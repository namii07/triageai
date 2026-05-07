const express = require('express');
const {
  createComplaint,
  getUserComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getStatistics
} = require('./complaint.controller');
const { auth }                                              = require('../../../middleware/auth');
const { roleMiddleware, departmentAccessMiddleware }        = require('../../../middleware/roleMiddleware');
const { upload }                                           = require('../../../services/cloudinaryService');
const { createComplaintValidator, updateStatusValidator }  = require('./complaint.validator');
const validate                                             = require('../../../middleware/validate');
const auditMiddleware                                      = require('../../../middleware/auditMiddleware');

const router = express.Router();

const adminOnly = [auth, roleMiddleware('department_admin', 'super_admin')];
const adminDept = [...adminOnly, departmentAccessMiddleware];

router.post('/',
  auth,
  upload.array('attachments', 5),
  createComplaintValidator,
  validate,
  auditMiddleware('COMPLAINT_CREATE', 'complaint'),
  createComplaint
);

router.get('/user',       auth,      getUserComplaints);
router.get('/statistics', ...adminDept, getStatistics);
router.get('/all',        ...adminDept, getAllComplaints);
router.get('/:id',        ...adminOnly, getComplaintById);

router.patch('/:id/status',
  ...adminOnly,
  updateStatusValidator,
  validate,
  auditMiddleware('STATUS_UPDATE', 'complaint'),
  updateComplaintStatus
);

module.exports = router;
