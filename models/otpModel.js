const db = require('../config/db');

const OtpModel = {
  async create(mobileNumber, otpCode, expiryMinutes = 5) {
    const [result] = await db.query(
      `INSERT INTO otp_verifications (mobile_number, otp_code, expires_at)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
      [mobileNumber, otpCode, expiryMinutes]
    );
    return result.insertId;
  },

  async verify(mobileNumber, otpCode) {
    const [rows] = await db.query(
      `SELECT * FROM otp_verifications
       WHERE mobile_number = ? AND otp_code = ? AND is_used = FALSE AND expires_at >= NOW()
       ORDER BY id DESC LIMIT 1`,
      [mobileNumber, otpCode]
    );

    if (!rows[0]) return false;

    await db.query('UPDATE otp_verifications SET is_used = TRUE WHERE id = ?', [rows[0].id]);
    return true;
  }
};

module.exports = OtpModel;
