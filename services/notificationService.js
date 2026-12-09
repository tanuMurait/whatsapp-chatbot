const NotificationModel = require('../models/notificationModel');

const NotificationService = {
  async notifyAdmin({ customerId = null, eventType, title, message }) {
    return NotificationModel.create({
      recipient_type: 'admin',
      customer_id: customerId,
      event_type: eventType,
      title,
      message
    });
  },

  async notifyCustomer({ customerId, eventType, title, message }) {
    return NotificationModel.create({
      recipient_type: 'customer',
      customer_id: customerId,
      event_type: eventType,
      title,
      message
    });
  }
};

module.exports = NotificationService;
