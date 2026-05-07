const express = require('express');
const { getAuditLogs }      = require('./audit.controller');
const { auth }              = require('../../../middleware/auth');
const { roleMiddleware }    = require('../../../middleware/roleMiddleware');

const router = express.Router();

// Super admin only — audit logs are sensitive
router.get('/', auth, roleMiddleware('super_admin'), getAuditLogs);

module.exports = router;
