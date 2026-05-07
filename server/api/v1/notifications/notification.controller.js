const notifService = require('../../../services/notificationService');

const getMyNotifications = async (req, res, next) => {
  try {
    const result = await notifService.getForUser(req.user.id);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

const markAllRead = async (req, res, next) => {
  try {
    await notifService.markAllRead(req.user.id);
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) { next(err); }
};

const markOneRead = async (req, res, next) => {
  try {
    await notifService.markOneRead(req.params.id, req.user.id);
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) { next(err); }
};

module.exports = { getMyNotifications, markAllRead, markOneRead };
