const { Op }     = require('sequelize');
const AuditLog   = require('../models/AuditLog');
const User       = require('../models/User');

const create = (data) => AuditLog.create(data);

const findAll = ({ where = {}, page = 1, limit = 20 }) =>
  AuditLog.findAndCountAll({
    where,
    order:   [['createdAt', 'DESC']],
    limit:   parseInt(limit),
    offset:  (parseInt(page) - 1) * parseInt(limit),
    include: [{
      model:      User,
      as:         'user',
      attributes: ['name', 'email', 'role'],
      required:   false   // LEFT JOIN — keep system logs with null userId
    }]
  });

const buildWhere = ({ action, entity, entityId, userId, from, to, search }) => {
  const where = {};

  if (action)   where.action   = action;
  if (entity)   where.entity   = entity;
  if (entityId) where.entityId = entityId;
  if (userId)   where.userId   = userId;

  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt[Op.gte] = new Date(from);
    if (to)   where.createdAt[Op.lte] = new Date(to);
  }

  if (search) {
    where[Op.or] = [
      { action:    { [Op.iLike]: `%${search}%` } },
      { entity:    { [Op.iLike]: `%${search}%` } },
      { ipAddress: { [Op.iLike]: `%${search}%` } }
    ];
  }

  return where;
};

module.exports = { create, findAll, buildWhere };
