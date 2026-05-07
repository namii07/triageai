const { body, param } = require('express-validator');

const VALID_STATUSES    = ['Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated'];
const VALID_DEPARTMENTS = ['Infrastructure', 'Healthcare', 'Education', 'Transport', 'Utilities', 'General'];

const createComplaintValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('department').trim().notEmpty().withMessage('Department is required')
    .isIn(VALID_DEPARTMENTS).withMessage('Invalid department'),
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ min: 5, max: 255 }).withMessage('Title must be 5–255 characters'),
  body('description').trim().notEmpty().withMessage('Description is required')
    .isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  body('location').trim().notEmpty().withMessage('Location is required')
];

const updateStatusValidator = [
  param('id').isUUID().withMessage('Invalid complaint ID'),
  body('status').notEmpty().withMessage('Status is required')
    .isIn(VALID_STATUSES).withMessage('Invalid status value'),
  body('adminNotes').optional().isString().trim()
];

module.exports = { createComplaintValidator, updateStatusValidator };
