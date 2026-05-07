const auditService = require('../../../services/auditService');

const getAuditLogs = async (req, res, next) => {
  try {
    const {
      action, entity, entityId, userId,
      from, to, search,
      page = 1, limit = 20
    } = req.query;

    const result = await auditService.getAll({
      action, entity, entityId, userId,
      from, to, search,
      page, limit
    });

    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

module.exports = { getAuditLogs };
