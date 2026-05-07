const express = require('express');
const { trackComplaint } = require('./track.controller');

const router = express.Router();

// Public — no auth required
router.get('/:id', trackComplaint);

module.exports = router;
