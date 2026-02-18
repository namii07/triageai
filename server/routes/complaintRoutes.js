const express = require('express');
const {
  createComplaint,
  getUserComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getStatistics
} = require('../controllers/complaintController');
const { auth } = require('../middleware/auth');
const { roleMiddleware, departmentAccessMiddleware } = require('../middleware/roleMiddleware');
const { upload } = require('../services/cloudinaryService');

const router = express.Router();

router.post('/', auth, upload.array('attachments', 5), createComplaint);
router.get('/user', auth, getUserComplaints);
router.get('/all', auth, roleMiddleware('department_admin', 'super_admin'), departmentAccessMiddleware, getAllComplaints);
router.get('/statistics', auth, roleMiddleware('department_admin', 'super_admin'), departmentAccessMiddleware, getStatistics);
router.get('/:id', auth, roleMiddleware('department_admin', 'super_admin'), getComplaintById);
router.patch('/:id/status', auth, roleMiddleware('department_admin', 'super_admin'), updateComplaintStatus);

module.exports = router;
