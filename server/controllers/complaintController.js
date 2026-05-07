const { Op, fn, col, literal } = require('sequelize');
const Complaint  = require('../models/Complaint');
const User       = require('../models/User');
const ApiError   = require('../utils/ApiError');
const logger     = require('../utils/logger');
const { classifyText, analyzeSentiment }                  = require('../utils/aiService');
const { calculatePriority }                               = require('../utils/priorityLogic');
const { calculateSLADeadline, getSLAStatus }              = require('../services/slaService');
const { sendComplaintCreatedEmail, sendStatusUpdateEmail } = require('../services/emailService');
const { uploadToCloudinary }                              = require('../services/cloudinaryService');

const buildDeptWhere = (req, extra = {}) => {
  const where = { ...extra };
  if (req.departmentFilter && req.departmentFilter !== 'All') {
    where.department = req.departmentFilter;
  }
  return where;
};

const withSLA = (c) => ({ ...c, slaStatus: getSLAStatus(c.slaDeadline) });

// ─── Create ──────────────────────────────────────────────────────────────────
const createComplaint = async (req, res, next) => {
  try {
    const { name, email, department, title, description, location } = req.body;

    const category    = await classifyText(description);
    const sentiment   = await analyzeSentiment(description);
    const priority    = calculatePriority(description, sentiment, category);
    const slaDeadline = calculateSLADeadline(priority);

    const attachments = [];
    if (req.files?.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, file.originalname);
        attachments.push({ url: result.secure_url, publicId: result.public_id, filename: file.originalname });
      }
    }

    const complaint = await Complaint.create({
      userId: req.user.id, name, email, department, title, description, location,
      category, sentiment, priority, slaDeadline, attachments,
      timeline: [{ action: 'Complaint submitted', by: name, timestamp: new Date() }]
    });

    await sendComplaintCreatedEmail(email, name, complaint.id, title);

    req.io?.emit('complaint:new', { id: complaint.id, title, priority, department });

    logger.info(`Complaint created: ${complaint.id} by user ${req.user.id}`);

    res.status(201).json({ success: true, message: 'Complaint submitted successfully', data: complaint });
  } catch (err) { next(err); }
};

// ─── Get user's own complaints ────────────────────────────────────────────────
const getUserComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      raw:   true
    });
    res.json({ success: true, data: { complaints: complaints.map(withSLA) } });
  } catch (err) { next(err); }
};

// ─── Get all (admin) ──────────────────────────────────────────────────────────
const getAllComplaints = async (req, res, next) => {
  try {
    const {
      department, status, priority, search,
      slaBreached, page = 1, limit = 10, sortBy = 'createdAt'
    } = req.query;

    const where = buildDeptWhere(req);
    if (!where.department && department) where.department = department;
    if (status)               where.status     = status;
    if (priority)             where.priority   = priority;
    if (slaBreached === 'true') where.slaBreached = true;
    if (search) {
      where[Op.or] = [
        { title:       { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { name:        { [Op.iLike]: `%${search}%` } }
      ];
    }

    const orderMap = {
      priority:  [['priority', 'ASC'], ['createdAt', 'DESC']],
      oldest:    [['createdAt', 'ASC']],
      createdAt: [['createdAt', 'DESC']]
    };

    const { count, rows } = await Complaint.findAndCountAll({
      where,
      order:   orderMap[sortBy] || orderMap.createdAt,
      limit:   parseInt(limit),
      offset:  (parseInt(page) - 1) * parseInt(limit),
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }],
      raw: true, nest: true
    });

    res.json({
      success: true,
      data: {
        complaints: rows.map(withSLA),
        pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / parseInt(limit)) }
      }
    });
  } catch (err) { next(err); }
};

// ─── Get by ID ────────────────────────────────────────────────────────────────
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id, {
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });

    if (!complaint) return next(ApiError.notFound('Complaint not found'));

    if (req.user.role === 'department_admin' && complaint.department !== req.user.department) {
      return next(ApiError.forbidden());
    }

    res.json({ success: true, data: { complaint: withSLA(complaint.toJSON()) } });
  } catch (err) { next(err); }
};

// ─── Update status ────────────────────────────────────────────────────────────
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;

    const complaint = await Complaint.findByPk(req.params.id);
    if (!complaint) return next(ApiError.notFound('Complaint not found'));

    if (req.user.role === 'department_admin' && complaint.department !== req.user.department) {
      return next(ApiError.forbidden());
    }

    const updatedTimeline = [
      ...complaint.timeline,
      { action: `Status updated to ${status}`, by: req.user.name, timestamp: new Date() }
    ];

    await complaint.update({
      status,
      adminNotes:  adminNotes ?? complaint.adminNotes,
      timeline:    updatedTimeline
    });

    await sendStatusUpdateEmail(complaint.email, complaint.name, complaint.id, complaint.title, status);

    req.io?.emit('complaint:updated', { id: complaint.id, status, title: complaint.title });

    logger.info(`Complaint ${complaint.id} status → ${status} by ${req.user.id}`);

    res.json({ success: true, message: 'Status updated successfully', data: { complaint } });
  } catch (err) { next(err); }
};

// ─── Statistics ───────────────────────────────────────────────────────────────
const getStatistics = async (req, res, next) => {
  try {
    const baseWhere = buildDeptWhere(req);

    const [total, highPriority, pending, resolved, escalated, slaBreached] = await Promise.all([
      Complaint.count({ where: baseWhere }),
      Complaint.count({ where: { ...baseWhere, priority: 'High' } }),
      Complaint.count({ where: { ...baseWhere, status: 'Pending' } }),
      Complaint.count({ where: { ...baseWhere, status: 'Resolved' } }),
      Complaint.count({ where: { ...baseWhere, status: 'Escalated' } }),
      Complaint.count({ where: { ...baseWhere, slaBreached: true } })
    ]);

    const [byDepartmentRows, byStatusRows, byPriorityRows] = await Promise.all([
      Complaint.findAll({ where: baseWhere, attributes: ['department', [fn('COUNT', col('id')), 'count']], group: ['department'], raw: true }),
      Complaint.findAll({ where: baseWhere, attributes: ['status',     [fn('COUNT', col('id')), 'count']], group: ['status'],     raw: true }),
      Complaint.findAll({ where: baseWhere, attributes: ['priority',   [fn('COUNT', col('id')), 'count']], group: ['priority'],   raw: true })
    ]);

    const recentUrgentRows = await Complaint.findAll({
      where: { ...baseWhere, [Op.or]: [{ priority: 'High' }, { slaBreached: true }] },
      order: [['createdAt', 'DESC']],
      limit: 5, raw: true
    });

    const monthlyTrendRows = await Complaint.findAll({
      where:      baseWhere,
      attributes: [
        [fn('EXTRACT', literal('"year" FROM "createdAt"')),  'year'],
        [fn('EXTRACT', literal('"month" FROM "createdAt"')), 'month'],
        [fn('COUNT', col('id')), 'count']
      ],
      group: [fn('EXTRACT', literal('"year" FROM "createdAt"')), fn('EXTRACT', literal('"month" FROM "createdAt"'))],
      order: [[fn('EXTRACT', literal('"year" FROM "createdAt"')), 'ASC'], [fn('EXTRACT', literal('"month" FROM "createdAt"')), 'ASC']],
      limit: 12, raw: true
    });

    res.json({
      success: true,
      data: {
        total, highPriority, pending, resolved, escalated, slaBreached,
        byDepartment: byDepartmentRows.map(r => ({ _id: r.department, count: parseInt(r.count) })),
        byStatus:     byStatusRows.map(r     => ({ _id: r.status,     count: parseInt(r.count) })),
        byPriority:   byPriorityRows.map(r   => ({ _id: r.priority,   count: parseInt(r.count) })),
        recentUrgent: recentUrgentRows.map(withSLA),
        monthlyTrend: monthlyTrendRows.map(r => ({
          _id: { year: parseInt(r.year), month: parseInt(r.month) },
          count: parseInt(r.count)
        }))
      }
    });
  } catch (err) { next(err); }
};

module.exports = {
  createComplaint, getUserComplaints, getAllComplaints,
  getComplaintById, updateComplaintStatus, getStatistics
};
