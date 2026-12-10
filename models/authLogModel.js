const db = require('../config/db');

const AuthLogModel = {
  async create({
    actor_type,
    actor_identifier,
    user_id = null,
    customer_id = null,
    action,
    status = 'success',
    ip_address = null,
    details = null
  }) {
    const [result] = await db.query(
      `INSERT INTO auth_logs
        (actor_type, actor_identifier, user_id, customer_id, action, status, ip_address, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [actor_type, actor_identifier, user_id, customer_id, action, status, ip_address, details]
    );
    return result.insertId;
  },

  async findAll({ actor_type, status, limit = 100 } = {}) {
    const conditions = [];
    const params = [];
    if (actor_type) {
      conditions.push('actor_type = ?');
      params.push(actor_type);
    }
    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
    params.push(safeLimit);

    const [rows] = await db.query(
      `SELECT * FROM auth_logs ${whereClause} ORDER BY created_at DESC, id DESC LIMIT ?`,
      params
    );
    return rows;
  },

  async findByCustomer(customerId, limit = 25) {
    const [rows] = await db.query(
      `SELECT * FROM auth_logs WHERE customer_id = ? ORDER BY created_at DESC, id DESC LIMIT ?`,
      [customerId, Math.min(Math.max(Number(limit) || 25, 1), 100)]
    );
    return rows;
  }
};

module.exports = AuthLogModel;
