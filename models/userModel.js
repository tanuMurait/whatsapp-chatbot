const db = require('../config/db');

const UserModel = {
  async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1', [
      email
    ]);
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await db.query(
      'SELECT id, full_name, firm_name, email, role, status, last_login_at, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async create({ full_name, firm_name, email, password_hash, role = 'Admin' }) {
    const [result] = await db.query(
      `INSERT INTO users (full_name, firm_name, email, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?, 'Active')`,
      [full_name, firm_name || 'ABC Consultants', email.toLowerCase(), password_hash, role]
    );
    return this.findById(result.insertId);
  },

  async touchLastLogin(id) {
    await db.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [id]);
  }
};

module.exports = UserModel;
