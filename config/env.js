const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  baseUrl: process.env.BASE_URL || 'http://localhost:5000',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'whatsapp_dms'
  },
  auth: {
    requireOtp: String(process.env.REQUIRE_OTP).toLowerCase() === 'true',
    otpExpiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES) || 5,
    jwtSecret: process.env.JWT_SECRET || 'demo_jwt_secret_change_in_production',
    tokenExpiryHours: Number(process.env.TOKEN_EXPIRY_HOURS) || 24
  },
  whatsapp: {
    mode: process.env.WHATSAPP_MODE || 'demo',
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'demo_verify_token',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || ''
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
  }
};
