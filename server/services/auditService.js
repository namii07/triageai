const auditRepo = require('../repositories/auditRepository');
const logger    = require('../utils/logger');

// Action constants — import these everywhere instead of raw strings
const ACTIONS = {
  LOGIN:             'LOGIN',
  REGISTER:          'REGISTER',
  LOGOUT:            'LOGOUT',
  COMPLAINT_CREATE:  'COMPLAINT_CREATE',
  COMPLAINT_VIEW:    'COMPLAINT_VIEW',
  STATUS_UPDATE:     'STATUS_UPDATE',
  ESCALATION:        'ESCALATION',
  BULK_ACTION:       'BULK_ACTION'
};

/**
 * Write an audit log entry.
 * Never throws — audit failures must not break the main request.
 */
const log = async ({
  userId    = null,
  action,
  entity    = null,
  entityId  = null,
  oldValue  = null,
  newValue  = null,
  ipAddress = null,
  userAgent = null,
  meta      = {}
}) => {
  try {
    await auditRepo.create({
      userId, action, entity, entityId,
      oldValue, newValue, ipAddress, userAgent, meta
    });
  } catch (err) {
    logger.warn(`Audit log failed [${action}]: ${err.message}`);
  }
};

/**
 * Query audit logs with filters + pagination.
 */
const getAll = async (filters) => {
  const where              = auditRepo.buildWhere(filters);
  const { count, rows }    = await auditRepo.findAll({
    where,
    page:  filters.page  || 1,
    limit: filters.limit || 20
  });

  return {
    logs: rows,
    pagination: {
      total: count,
      page:  parseInt(filters.page  || 1),
      pages: Math.ceil(count / parseInt(filters.limit || 20))
    }
  };
};

module.exports = { log, getAll, ACTIONS };
