const Complaint = require('../models/Complaint');
const { classifyText, analyzeSentiment } = require('../utils/aiService');
const { calculatePriority } = require('../utils/priorityLogic');
const { calculateSLADeadline, getSLAStatus } = require('../services/slaService');
const { sendComplaintCreatedEmail, sendStatusUpdateEmail } = require('../services/emailService');
const { uploadToCloudinary } = require('../services/cloudinaryService');

const createComplaint = async (req, res) => {
  try {
    const { name, email, department, title, description, location } = req.body;

    if (!name || !email || !department || !title || !description || !location) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const category = await classifyText(description);
    const sentiment = await analyzeSentiment(description);
    const priority = calculatePriority(description, sentiment, category);
    const slaDeadline = calculateSLADeadline(priority);

    const attachments = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, file.originalname);
        attachments.push({
          url: result.secure_url,
          publicId: result.public_id,
          filename: file.originalname
        });
      }
    }

    const complaint = new Complaint({
      userId: req.user._id,
      name,
      email,
      department,
      title,
      description,
      location,
      category,
      sentiment,
      priority,
      slaDeadline,
      attachments,
      timeline: [{
        action: 'Complaint created',
        by: name,
        timestamp: new Date()
      }]
    });

    await complaint.save();

    await sendComplaintCreatedEmail(email, name, complaint._id, title);

    if (req.io) {
      req.io.emit('complaint:new', {
        id: complaint._id,
        title,
        priority,
        department
      });
    }

    res.status(201).json({
      message: 'Complaint submitted successfully',
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    const complaintsWithSLA = complaints.map(c => ({
      ...c.toObject(),
      slaStatus: getSLAStatus(c.slaDeadline)
    }));

    res.json({ complaints: complaintsWithSLA });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAllComplaints = async (req, res) => {
  try {
    const { department, status, priority, search, slaBreached, page = 1, limit = 10, sortBy = 'createdAt' } = req.query;

    const query = {};

    if (req.departmentFilter && req.departmentFilter !== 'All') {
      query.department = req.departmentFilter;
    } else if (department) {
      query.department = department;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (slaBreached === 'true') query.slaBreached = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const sortOptions = {};
    
    if (sortBy === 'priority') {
      sortOptions.priority = 1;
      sortOptions.createdAt = -1;
    } else if (sortBy === 'oldest') {
      sortOptions.createdAt = 1;
    } else {
      sortOptions.createdAt = -1;
    }

    const complaints = await Complaint.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('userId', 'name email')
      .lean();

    const complaintsWithSLA = complaints.map(c => ({
      ...c,
      slaStatus: getSLAStatus(c.slaDeadline)
    }));

    const total = await Complaint.countDocuments(query);

    res.json({
      complaints: complaintsWithSLA,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findById(id).populate('userId', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (req.user.role === 'department_admin' && complaint.department !== req.user.department) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const complaintWithSLA = {
      ...complaint.toObject(),
      slaStatus: getSLAStatus(complaint.slaDeadline)
    };

    res.json({ complaint: complaintWithSLA });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (!['Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (req.user.role === 'department_admin' && complaint.department !== req.user.department) {
      return res.status(403).json({ message: 'Access denied' });
    }

    complaint.status = status;
    if (adminNotes) complaint.adminNotes = adminNotes;

    complaint.timeline.push({
      action: `Status updated to ${status}`,
      by: req.user.name,
      timestamp: new Date()
    });

    await complaint.save();

    await sendStatusUpdateEmail(complaint.email, complaint.name, complaint._id, complaint.title, status);

    if (req.io) {
      req.io.emit('complaint:updated', {
        id: complaint._id,
        status,
        title: complaint.title
      });
    }

    res.json({ message: 'Status updated successfully', complaint });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getStatistics = async (req, res) => {
  try {
    const query = {};
    
    if (req.departmentFilter && req.departmentFilter !== 'All') {
      query.department = req.departmentFilter;
    }

    const total = await Complaint.countDocuments(query);
    const highPriority = await Complaint.countDocuments({ ...query, priority: 'High' });
    const pending = await Complaint.countDocuments({ ...query, status: 'Pending' });
    const resolved = await Complaint.countDocuments({ ...query, status: 'Resolved' });
    const escalated = await Complaint.countDocuments({ ...query, status: 'Escalated' });
    const slaBreached = await Complaint.countDocuments({ ...query, slaBreached: true });
    
    const byDepartment = await Complaint.aggregate([
      { $match: query },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    const byStatus = await Complaint.aggregate([
      { $match: query },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const byPriority = await Complaint.aggregate([
      { $match: query },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const recentUrgent = await Complaint.find({
      ...query,
      $or: [{ priority: 'High' }, { slaBreached: true }]
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const urgentWithSLA = recentUrgent.map(c => ({
      ...c,
      slaStatus: getSLAStatus(c.slaDeadline)
    }));

    const monthlyTrend = await Complaint.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    res.json({
      total,
      highPriority,
      pending,
      resolved,
      escalated,
      slaBreached,
      byDepartment,
      byStatus,
      byPriority,
      recentUrgent: urgentWithSLA,
      monthlyTrend
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createComplaint,
  getUserComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getStatistics
};
