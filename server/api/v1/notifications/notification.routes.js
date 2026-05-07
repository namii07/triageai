const express = require('express');
const { getMyNotifications, markAllRead, markOneRead } = require('./notification.controller');
const { auth } = require('../../../middleware/auth');

const router = express.Router();

router.get('/',              auth, getMyNotifications);
router.patch('/read-all',    auth, markAllRead);
router.patch('/:id/read',    auth, markOneRead);

module.exports = router;
