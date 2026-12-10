const CustomerModel = require('../models/customerModel');
const NotificationModel = require('../models/notificationModel');
const NotificationService = require('../services/notificationService');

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
      let notification;
      if (req.body.recipient_type === 'customer' && req.body.customer_id) {
        notification = await NotificationService.notifyCustomer({
          customerId: req.body.customer_id,
          eventType: req.body.event_type,
          title: req.body.title,
          message: req.body.message
        });
      } else {
        notification = await NotificationModel.create(req.body);
      }
      res.status(201).json({ success: true, data: notification });
    } catch (err) {
      next(err);
    }
  },

  async runExpiryCheck(req, res, next) {
    try {
      const days = Number(req.body?.days_ahead ?? 7);
      const summary = await NotificationService.runExpiryCheck(days);
      return res.json({ success: true, data: summary });
    } catch (err) {
      return next(err);
    }
  },

  async sendComplianceReminder(req, res, next) {
    try {
      const { customer_id, title, message } = req.body;
      const targets = customer_id
        ? [await CustomerModel.findById(customer_id)].filter(Boolean)
        : await CustomerModel.findAll({ status: 'Active' });

      if (!targets.length) {
        return res.status(404).json({ success: false, message: 'No active target customers found' });
      }

      const sent = [];
      for (const cust of targets) {
        const notif = await NotificationService.notifyCustomer({
          customerId: cust.id,
          mobileNumber: cust.mobile_number,
          eventType: 'COMPLIANCE_REMINDER',
          title: title || 'Upcoming Compliance Reminder',
          message:
            message ||
            `Hello ${cust.name}, please submit pending tax and compliance records before the due date.`
        });
        sent.push(notif);
      }

      return res.status(201).json({
        success: true,
        data: { sentCount: sent.length, notifications: sent }
      });
    } catch (err) {
      return next(err);
    }
  },

  async notifyFilingCompleted(req, res, next) {
    try {
      const { customer_id, filing_name, remarks } = req.body;
      const customer = await CustomerModel.findById(customer_id);
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }

      const notif = await NotificationService.notifyCustomer({
        customerId: customer.id,
        mobileNumber: customer.mobile_number,
        eventType: 'FILING_COMPLETED',
        title: `Filing Completed: ${filing_name}`,
        message:
          remarks ||
          `Good news ${customer.name}! Your ${filing_name} filing is completed. Reply "Hi" on WhatsApp anytime to download your acknowledgement PDF.`
      });

      return res.status(201).json({ success: true, data: notif });
    } catch (err) {
      return next(err);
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
      const count = await NotificationModel.markAllAsRead();
      return res.json({ success: true, updated_count: count });
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = NotificationController;
