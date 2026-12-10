const env = require('../config/env');
const AuthLogModel = require('../models/authLogModel');
const CustomerModel = require('../models/customerModel');
const OtpModel = require('../models/otpModel');
const NotificationService = require('./notificationService');

const AuthService = {
  async verifyCustomerByMobile(mobileNumber) {
    const customer = await CustomerModel.findByMobile(mobileNumber);

    if (!customer) {
      await AuthLogModel.create({
        actor_type: 'customer',
        actor_identifier: mobileNumber,
        action: 'WHATSAPP_MOBILE_AUTH',
        status: 'blocked',
        details: 'Unregistered WhatsApp mobile number'
      }).catch(() => {});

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
      await AuthLogModel.create({
        actor_type: 'customer',
        actor_identifier: mobileNumber,
        customer_id: customer.id,
        action: 'WHATSAPP_MOBILE_AUTH',
        status: 'blocked',
        details: `Inactive customer account (${customer.name})`
      }).catch(() => {});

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

    await AuthLogModel.create({
      actor_type: 'customer',
      actor_identifier: mobileNumber,
      customer_id: customer.id,
      action: 'WHATSAPP_MOBILE_AUTH',
      status: 'success',
      details: `Verified active customer ${customer.name}`
    }).catch(() => {});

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

  async verifyOtp(mobileNumber, otpCode, customerId = null) {
    const valid = await OtpModel.verify(mobileNumber, otpCode);
    await AuthLogModel.create({
      actor_type: 'customer',
      actor_identifier: mobileNumber,
      customer_id: customerId,
      action: 'WHATSAPP_OTP_VERIFY',
      status: valid ? 'success' : 'failed',
      details: valid ? 'OTP verified' : 'Invalid or expired OTP'
    }).catch(() => {});
    return valid;
  }
};

module.exports = AuthService;
