const Notification = require('../models/Notification');

const create = (data) =>
  Notification.create(data);

const findByUserId = (userId, limit = 20) =>
  Notification.findAll({
    where:  { userId },
    order:  [['createdAt', 'DESC']],
    limit,
    raw:    true
  });

const countUnread = (userId) =>
  Notification.count({ where: { userId, isRead: false } });

const markAllRead = (userId) =>
  Notification.update({ isRead: true }, { where: { userId, isRead: false } });

const markOneRead = (id, userId) =>
  Notification.update({ isRead: true }, { where: { id, userId } });

const deleteOld = (userId) =>
  Notification.destroy({
    where: { userId },
    order: [['createdAt', 'ASC']],
    limit: 100  // keep latest 100 per user
  });

module.exports = { create, findByUserId, countUnread, markAllRead, markOneRead, deleteOld };
