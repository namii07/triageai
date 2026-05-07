const { Op }        = require('sequelize');
const complaintRepo  = require('../../../repositories/complaintRepository');
const ApiError       = require('../../../utils/ApiError');
const logger         = require('../../../utils/logger');
const cache          = require('../../../services/cacheService');
const notifService   = require('../../../services/notificationService');
const userRepo       = require('../../../repositories/userRepository');
const { classifyText, analyzeSentiment }                  = require('../../../utils/aiService');
const { calculatePriority }                               = require('../../../utils/priorityLogic');
const { calculateSLADeadline, getSLAStatus }              = require('../../../services/slaService');
const { sendComplaintCreatedEmail, sendStatusUpdateEmail } = require('../../../services/emailService');
const { uploadToCloudinary }                              = require('../../../services/cloudinaryService');

// ─── helpers ──────────────────────────────────────────────────────────────────

const withSLA = (c) => ({ ...c, slaStatus: getSLAStatus(c.slaDeadline) });

const ORDER_MAP = {
  priority:  [['priority', 'ASC'], ['createdAt', 'DESC']],
  oldest:    [['createdAt', 'ASC']],
  createdAt: [['createdAt', 'DESC']]
};

/**
 * Invalidate all cache keys that could be stale after a write.
 * Called after create, updateStatus, and escalation.
 */
const invalidateComplaintCaches = async (userId, complaintId) => {
  await Promise.all([
    cache.invalidatePattern('stats:*'),
    cache.invalidatePattern('complaints:all:*'),
    cache.del(cache.keys.userComplaints(userId)),
    complaintId ? cache.del(cache.keys.complaint(complaintId)) : Promise.resolve()
  ]);
};

// ─── service methods ──────────────────────────────────────────────────────────

const create = async ({ body, files, user, io }) => {
  const { name, email, department, title, description, location } = body;

  // AI classification — run in parallel
  const [category, sentiment] = await Promise.all([
    classifyText(description),
    analyzeSentiment(description)
  ]);

  const priority    = calculatePriority(description, sentiment, category);
  const slaDeadline = calculateSLADeadline(priority);

  // File uploads
  const attachments = [];
  if (files?.length > 0) {
    for (const file of files) {
      const result = await uploadToCloudinary(file.buffer, file.originalname);
      attachments.push({
        url:      result.secure_url,
        publicId: result.public_id,
        filename: file.originalname
      });
    }
  }

  const complaint = await complaintRepo.create({
    userId: user.id,
    name, email, department, title, description, location,
    category, sentiment, priority, slaDeadline, attachments,
    timeline: [{ action: 'Complaint submitted', by: name, timestamp: new Date() }]
  });

  // Invalidate caches after new complaint
  await invalidateComplaintCaches(user.id, null);

  // Non-blocking side effects
  sendComplaintCreatedEmail(email, name, complaint.id, title).catch(
    (e) => logger.warn(`Email failed for complaint ${complaint.id}: ${e.message}`)
  );
  io?.emit('complaint:new', { id: complaint.id, title, priority, department });

  // Notify the submitting citizen
  notifService.notify({
    userId:  user.id,
    title:   'Complaint Submitted',
    message: `Your complaint "${title}" has been received and is being reviewed.`,
    type:    'complaint_created',
    meta:    { complaintId: complaint.id },
    io
  });

  // Notify all super admins of new high-priority complaint
  if (priority === 'High') {
    notifService.notifySuperAdmins({
      title:   'High Priority Complaint',
      message: `New high priority complaint: "${title}" in ${department}`,
      type:    'complaint_created',
      meta:    { complaintId: complaint.id, priority, department },
      io,
      userRepo
    });
  }

  logger.info(`Complaint created: ${complaint.id} | priority: ${priority} | user: ${user.id}`);
  return complaint;
};

const getUserComplaints = async (userId) => {
  const cacheKey = cache.keys.userComplaints(userId);

  return cache.wrap(cacheKey, cache.TTL.COMPLAINTS, async () => {
    const complaints = await complaintRepo.findByUserId(userId);
    return complaints.map(withSLA);
  });
};

const getAll = async ({ query, departmentFilter }) => {
  const {
    department, status, priority, search,
    slaBreached, page = 1, limit = 10, sortBy = 'createdAt'
  } = query;

  const where = {};
  if (departmentFilter && departmentFilter !== 'All') where.department = departmentFilter;
  else if (department) where.department = department;

  if (status)                 where.status      = status;
  if (priority)               where.priority    = priority;
  if (slaBreached === 'true') where.slaBreached = true;

  if (search) {
    where[Op.or] = [
      { title:       { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
      { name:        { [Op.iLike]: `%${search}%` } }
    ];
  }

  const parsedPage  = parseInt(page);
  const parsedLimit = parseInt(limit);

  // Only cache non-search, first-page requests
  const isCacheable = !search && parsedPage === 1;
  const cacheKey    = cache.keys.allComplaints({ where, sortBy, limit: parsedLimit });

  const fetchFn = async () => {
    const { count, rows } = await complaintRepo.findAndCountAll({
      where,
      order:  ORDER_MAP[sortBy] || ORDER_MAP.createdAt,
      limit:  parsedLimit,
      offset: (parsedPage - 1) * parsedLimit
    });
    return {
      complaints: rows.map(withSLA),
      pagination: {
        total: count,
        page:  parsedPage,
        pages: Math.ceil(count / parsedLimit)
      }
    };
  };

  return isCacheable
    ? cache.wrap(cacheKey, cache.TTL.COMPLAINTS, fetchFn)
    : fetchFn();
};

const getById = async ({ id, user }) => {
  const cacheKey = cache.keys.complaint(id);

  const complaint = await cache.wrap(cacheKey, cache.TTL.COMPLAINTS, async () => {
    const found = await complaintRepo.findById(id);
    return found ? found.toJSON() : null;
  });

  if (!complaint) throw ApiError.notFound('Complaint not found');

  if (user.role === 'department_admin' && complaint.department !== user.department) {
    throw ApiError.forbidden();
  }

  return withSLA(complaint);
};

const updateStatus = async ({ id, status, adminNotes, user, io }) => {
  const complaint = await complaintRepo.findById(id);
  if (!complaint) throw ApiError.notFound('Complaint not found');

  if (user.role === 'department_admin' && complaint.department !== user.department) {
    throw ApiError.forbidden();
  }

  const updatedTimeline = [
    ...complaint.timeline,
    { action: `Status updated to ${status}`, by: user.name, timestamp: new Date() }
  ];

  const updated = await complaintRepo.update(id, {
    status,
    adminNotes:  adminNotes ?? complaint.adminNotes,
    timeline:    updatedTimeline
  });

  // Invalidate all related caches
  await invalidateComplaintCaches(complaint.userId, id);

  sendStatusUpdateEmail(complaint.email, complaint.name, complaint.id, complaint.title, status).catch(
    (e) => logger.warn(`Status email failed for ${complaint.id}: ${e.message}`)
  );
  io?.emit('complaint:updated', { id: complaint.id, status, title: complaint.title });

  // Notify the complaint owner
  notifService.notify({
    userId:  complaint.userId,
    title:   'Complaint Status Updated',
    message: `Your complaint "${complaint.title}" status changed to ${status}.`,
    type:    'status_update',
    meta:    { complaintId: complaint.id, status },
    io
  });

  logger.info(`Complaint ${id} → ${status} by user ${user.id}`);
  return updated;
};

const getStatistics = async ({ departmentFilter }) => {
  const dept     = departmentFilter || 'all';
  const cacheKey = cache.keys.statistics(dept);

  return cache.wrap(cacheKey, cache.TTL.STATISTICS, async () => {
    const baseWhere = {};
    if (departmentFilter && departmentFilter !== 'All') {
      baseWhere.department = departmentFilter;
    }

    // All 10 queries run in parallel
    const [
      total, highPriority, pending, resolved, escalated, slaBreached,
      byDeptRows, byStatusRows, byPriorityRows, recentUrgentRows, monthlyRows
    ] = await Promise.all([
      complaintRepo.countWhere(baseWhere),
      complaintRepo.countWhere({ ...baseWhere, priority: 'High' }),
      complaintRepo.countWhere({ ...baseWhere, status: 'Pending' }),
      complaintRepo.countWhere({ ...baseWhere, status: 'Resolved' }),
      complaintRepo.countWhere({ ...baseWhere, status: 'Escalated' }),
      complaintRepo.countWhere({ ...baseWhere, slaBreached: true }),
      complaintRepo.groupBy(baseWhere, 'department'),
      complaintRepo.groupBy(baseWhere, 'status'),
      complaintRepo.groupBy(baseWhere, 'priority'),
      complaintRepo.findRecentUrgent(baseWhere, 5),
      complaintRepo.findMonthlyTrend(baseWhere, 12)
    ]);

    return {
      total, highPriority, pending, resolved, escalated, slaBreached,
      byDepartment: byDeptRows.map(r    => ({ _id: r.department, count: parseInt(r.count) })),
      byStatus:     byStatusRows.map(r  => ({ _id: r.status,     count: parseInt(r.count) })),
      byPriority:   byPriorityRows.map(r => ({ _id: r.priority,  count: parseInt(r.count) })),
      recentUrgent: recentUrgentRows.map(withSLA),
      monthlyTrend: monthlyRows.map(r   => ({
        _id:   { year: parseInt(r.year), month: parseInt(r.month) },
        count: parseInt(r.count)
      }))
    };
  });
};

module.exports = { create, getUserComplaints, getAll, getById, updateStatus, getStatistics };
