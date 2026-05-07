const notifRepo = require('../repositories/notificationRepository');
const logger    = require('../utils/logger');

/**
 * Create a notification for a user and push it via socket.
 * @param {object} opts
 * @param {string}  opts.userId
 * @param {string}  opts.title
 * @param {string}  opts.message
 * @param {string}  opts.type    — enum value from Notification model
 * @param {object}  opts.meta    — extra data e.g. { complaintId, status }
 * @param {object}  opts.io      — socket.io server instance
 */
const notify = async ({ userId, title, message, type = 'system', meta = {}, io }) => {
  try {
    const notification = await notifRepo.create({ userId, title, message, type, meta });

    // Push to user's private socket room
    if (io) {
      io.to(`user:${userId}`).emit('notification:new', {
        id:        notification.id,
        title:     notification.title,
        message:   notification.message,
        type:      notification.type,
        meta:      notification.meta,
        isRead:    false,
        createdAt: notification.createdAt
      });
    }

    return notification;
  } catch (err) {
    // Notifications must never crash the main request
    logger.warn(`Notification failed for user ${userId}: ${err.message}`);
    return null;
  }
};

/**
 * Notify all super admins — used for escalations.
 */
const notifySuperAdmins = async ({ title, message, type, meta, io, userRepo }) => {
  try {
    const admins = await userRepo.findAll({ role: 'super_admin' });
    await Promise.all(
      admins.map((admin) => notify({ userId: admin.id, title, message, type, meta, io }))
    );
  } catch (err) {
    logger.warn(`Super admin notification failed: ${err.message}`);
  }
};

const getForUser = async (userId) => {
  const [notifications, unreadCount] = await Promise.all([
    notifRepo.findByUserId(userId, 20),
    notifRepo.countUnread(userId)
  ]);
  return { notifications, unreadCount };
};

const markAllRead  = (userId) => notifRepo.markAllRead(userId);
const markOneRead  = (id, userId) => notifRepo.markOneRead(id, userId);

module.exports = { notify, notifySuperAdmins, getForUser, markAllRead, markOneRead };
