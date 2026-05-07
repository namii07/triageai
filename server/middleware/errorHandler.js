const ApiError = require('../utils/ApiError');
const logger   = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Sequelize validation error
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const errors = err.errors.map(e => ({ field: e.path, message: e.message }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  // Our own operational errors
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      logger.error(`${err.message}`, { stack: err.stack, url: req.originalUrl, method: req.method });
    }
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors.length > 0 && { errors: err.errors })
    });
  }

  // Unknown errors — don't leak details in production
  logger.error('Unhandled error', {
    message:  err.message,
    stack:    err.stack,
    url:      req.originalUrl,
    method:   req.method,
    body:     req.body,
    userId:   req.user?.id
  });

  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Something went wrong. Please try again.'
      : err.message
  });
};

module.exports = errorHandler;
