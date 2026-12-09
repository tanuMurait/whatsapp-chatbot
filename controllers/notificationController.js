const NotificationModel = require('../models/notificationModel');

const NotificationController = {
  async list(req, res, next) {
    try {
      const notifications = await NotificationModel.findAll({
        recipient_type: req.query.recipient_type,
        is_read: req.query.is_read
      });
      res.json({ success: true, count: notifications.length, data: notifications });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const notification = await NotificationModel.create(req.body);
      res.status(201).json({ success: true, data: notification });
    } catch (err) {
      next(err);
    }
  },

  async markAsRead(req, res, next) {
    try {
      const updated = await NotificationModel.markAsRead(req.params.id);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Notification not found' });
      }
      return res.json({ success: true, message: 'Notification marked as read' });
    } catch (err) {
      return next(err);
    }
  },

  async markAllAsRead(_req, res, next) {
    try {
      await NotificationModel.markAllAsRead();
      return res.json({ success: true, message: 'All notifications marked as read' });
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = NotificationController;
