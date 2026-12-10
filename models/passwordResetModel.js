const db = require('../config/db');

const PasswordResetModel = {
  async create({ user_id, email, reset_token, expiryMinutes = 15 }) {
    await db.query('UPDATE password_resets SET is_used = TRUE WHERE user_id = ? AND is_used = FALSE', [
      user_id
    ]);
    const [result] = await db.query(
      `INSERT INTO password_resets (user_id, email, reset_token, expires_at)
       VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
      [user_id, email.toLowerCase(), reset_token, expiryMinutes]
    );
    return result.insertId;
  },

  async findValid(email, resetToken) {
    const [rows] = await db.query(
      `SELECT * FROM password_resets
       WHERE LOWER(email) = LOWER(?)
         AND reset_token = ?
         AND is_used = FALSE
         AND expires_at > NOW()
       ORDER BY id DESC
       LIMIT 1`,
      [email, resetToken]
    );
    return rows[0] || null;
  },

  async markUsed(id) {
    await db.query('UPDATE password_resets SET is_used = TRUE WHERE id = ?', [id]);
  }
};

module.exports = PasswordResetModel;
