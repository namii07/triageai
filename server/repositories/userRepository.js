const User = require('../models/User');

const findByEmail = (email) =>
  User.findOne({ where: { email } });

const findById = (id) =>
  User.findByPk(id, { attributes: { exclude: ['password'] } });

const findByIdWithPassword = (id) =>
  User.findByPk(id);

const create = (data) =>
  User.create(data);

const findAll = (where = {}) =>
  User.findAll({ where, attributes: { exclude: ['password'] } });

const upsert = (data) =>
  User.upsert(data, { conflictFields: ['email'] });

module.exports = {
  findByEmail,
  findById,
  findByIdWithPassword,
  create,
  findAll,
  upsert
};
