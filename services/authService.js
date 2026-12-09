const env = require('../config/env');
const CustomerModel = require('../models/customerModel');
const OtpModel = require('../models/otpModel');
const NotificationService = require('./notificationService');

const AuthService = {
  async verifyCustomerByMobile(mobileNumber) {
    const customer = await CustomerModel.findByMobile(mobileNumber);

    if (!customer) {
      await NotificationService.notifyAdmin({
        eventType: 'AUTHENTICATION_FAILED',
        title: 'Unregistered WhatsApp Number',
        message: `Unregistered number ${mobileNumber} attempted to access customer documents.`
      });
      return {
        authenticated: false,
        reason: 'UNREGISTERED_NUMBER',
        message: 'Your mobile number is not registered with ABC Consultants. Please contact support.'
      };
    }

    if (customer.status !== 'Active') {
      await NotificationService.notifyAdmin({
        customerId: customer.id,
        eventType: 'AUTHENTICATION_FAILED',
        title: 'Inactive Customer Attempt',
        message: `Inactive customer ${customer.name} (${mobileNumber}) attempted to access documents.`
      });
      return {
        authenticated: false,
        customer,
        reason: 'INACTIVE_ACCOUNT',
        message: 'Your account is currently inactive. Please contact ABC Consultants to reactivate.'
      };
    }

    return {
      authenticated: true,
      requiresOtp: env.auth.requireOtp,
      customer
    };
  },

  async generateAndStoreOtp(mobileNumber) {
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    await OtpModel.create(mobileNumber, otpCode, env.auth.otpExpiryMinutes);
    return otpCode;
  },

  async verifyOtp(mobileNumber, otpCode) {
    return OtpModel.verify(mobileNumber, otpCode);
  }
};

module.exports = AuthService;
