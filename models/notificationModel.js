const db = require('../config/db');

const NotificationModel = {
  async create(data) {
    const [result] = await db.query(
      `INSERT INTO notifications (recipient_type, customer_id, event_type, title, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.recipient_type,
        data.customer_id || null,
        data.event_type,
        data.title,
        data.message
      ]
    );
    const [rows] = await db.query('SELECT * FROM notifications WHERE id = ?', [result.insertId]);
    return rows[0];
  },

  async findAll({ recipient_type, is_read } = {}) {
    const conditions = [];
    const params = [];

    if (recipient_type) {
      conditions.push('n.recipient_type = ?');
      params.push(recipient_type);
    }
    if (is_read !== undefined) {
      conditions.push('n.is_read = ?');
      params.push(is_read === 'true' || is_read === true ? 1 : 0);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await db.query(
      `SELECT n.*, c.name AS customer_name, c.mobile_number
       FROM notifications n
       LEFT JOIN customers c ON n.customer_id = c.id
       ${whereClause}
       ORDER BY n.created_at DESC`,
      params
    );
    return rows;
  },

  async markAsRead(id) {
    const [result] = await db.query('UPDATE notifications SET is_read = TRUE WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async markAllAsRead() {
    const [result] = await db.query('UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE');
    return result.affectedRows;
  }
};

module.exports = NotificationModel;
