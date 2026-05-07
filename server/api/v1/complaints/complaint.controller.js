const complaintService = require('./complaint.service');

const createComplaint = async (req, res, next) => {
  try {
    const complaint = await complaintService.create({
      body:  req.body,
      files: req.files,
      user:  req.user,
      io:    req.io
    });
    res.status(201).json({ success: true, message: 'Complaint submitted successfully', data: { complaint } });
  } catch (err) { next(err); }
};

const getUserComplaints = async (req, res, next) => {
  try {
    const complaints = await complaintService.getUserComplaints(req.user.id);
    res.json({ success: true, data: { complaints } });
  } catch (err) { next(err); }
};

const getAllComplaints = async (req, res, next) => {
  try {
    const result = await complaintService.getAll({
      query:            req.query,
      departmentFilter: req.departmentFilter
    });
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await complaintService.getById({
      id:   req.params.id,
      user: req.user
    });
    res.json({ success: true, data: { complaint } });
  } catch (err) { next(err); }
};

const updateComplaintStatus = async (req, res, next) => {
  try {
    const complaint = await complaintService.updateStatus({
      id:         req.params.id,
      status:     req.body.status,
      adminNotes: req.body.adminNotes,
      user:       req.user,
      io:         req.io
    });
    res.json({ success: true, message: 'Status updated successfully', data: { complaint } });
  } catch (err) { next(err); }
};

const getStatistics = async (req, res, next) => {
  try {
    const stats = await complaintService.getStatistics({
      departmentFilter: req.departmentFilter
    });
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
};

module.exports = {
  createComplaint,
  getUserComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getStatistics
};
