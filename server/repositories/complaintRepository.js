const { Op, fn, col, literal } = require('sequelize');
const Complaint = require('../models/Complaint');
const User      = require('../models/User');

const USER_ATTRS = ['name', 'email'];

const findById = (id) =>
  Complaint.findByPk(id, {
    include: [{ model: User, as: 'user', attributes: USER_ATTRS }]
  });

const findByUserId = (userId) =>
  Complaint.findAll({
    where: { userId },
    order: [['createdAt', 'DESC']],
    raw:   true
  });

const findAndCountAll = ({ where, order, limit, offset }) =>
  Complaint.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: [{ model: User, as: 'user', attributes: USER_ATTRS }],
    raw:  true,
    nest: true
  });

const create = (data) =>
  Complaint.create(data);

const update = async (id, data) => {
  await Complaint.update(data, { where: { id } });
  return findById(id);
};

const countWhere = (where) =>
  Complaint.count({ where });

const groupBy = (where, field) =>
  Complaint.findAll({
    where,
    attributes: [field, [fn('COUNT', col('id')), 'count']],
    group:      [field],
    raw:        true
  });

const findRecentUrgent = (where, limit = 5) =>
  Complaint.findAll({
    where: {
      ...where,
      [Op.or]: [{ priority: 'High' }, { slaBreached: true }]
    },
    order: [['createdAt', 'DESC']],
    limit,
    raw: true
  });

const findMonthlyTrend = (where, limit = 12) =>
  Complaint.findAll({
    where,
    attributes: [
      [fn('EXTRACT', literal('"year" FROM "createdAt"')),  'year'],
      [fn('EXTRACT', literal('"month" FROM "createdAt"')), 'month'],
      [fn('COUNT', col('id')), 'count']
    ],
    group: [
      fn('EXTRACT', literal('"year" FROM "createdAt"')),
      fn('EXTRACT', literal('"month" FROM "createdAt"'))
    ],
    order: [
      [fn('EXTRACT', literal('"year" FROM "createdAt"')),  'ASC'],
      [fn('EXTRACT', literal('"month" FROM "createdAt"')), 'ASC']
    ],
    limit,
    raw: true
  });

const findUnresolvedBeforeDeadline = () =>
  Complaint.findAll({
    where: {
      status:      { [Op.in]: ['Pending', 'In Progress'] },
      slaBreached: false
    }
  });

module.exports = {
  findById,
  findByUserId,
  findAndCountAll,
  create,
  update,
  countWhere,
  groupBy,
  findRecentUrgent,
  findMonthlyTrend,
  findUnresolvedBeforeDeadline
};
