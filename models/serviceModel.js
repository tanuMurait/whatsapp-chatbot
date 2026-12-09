const db = require('../config/db');

function parseServiceRow(row) {
  if (!row) return null;
  return {
    ...row,
    faqs: typeof row.faqs === 'string' ? JSON.parse(row.faqs) : row.faqs || [],
    required_documents:
      typeof row.required_documents === 'string'
        ? JSON.parse(row.required_documents)
        : row.required_documents || []
  };
}

const ServiceModel = {
  async findAll({ status } = {}) {
    const whereClause = status ? 'WHERE status = ?' : '';
    const params = status ? [status] : [];
    const [rows] = await db.query(
      `SELECT * FROM services ${whereClause} ORDER BY id ASC`,
      params
    );
    return rows.map(parseServiceRow);
  },

  async findById(id) {
    const [rows] = await db.query('SELECT * FROM services WHERE id = ?', [id]);
    return parseServiceRow(rows[0]);
  },

  async findByKeyword(query) {
    const term = `%${query.toLowerCase()}%`;
    const [rows] = await db.query(
      `SELECT * FROM services
       WHERE status = 'Active'
         AND (LOWER(service_name) LIKE ? OR LOWER(description) LIKE ?)
       ORDER BY id ASC`,
      [term, term]
    );
    return rows.map(parseServiceRow);
  },

  async create(data) {
    const [result] = await db.query(
      `INSERT INTO services
        (service_name, description, faqs, required_documents, processing_time, charges, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.service_name,
        data.description,
        JSON.stringify(data.faqs || []),
        JSON.stringify(data.required_documents || []),
        data.processing_time || null,
        data.charges || null,
        data.status || 'Active'
      ]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const existing = await this.findById(id);
    if (!existing) return null;

    await db.query(
      `UPDATE services SET
        service_name = ?,
        description = ?,
        faqs = ?,
        required_documents = ?,
        processing_time = ?,
        charges = ?,
        status = ?
       WHERE id = ?`,
      [
        data.service_name ?? existing.service_name,
        data.description ?? existing.description,
        JSON.stringify(data.faqs ?? existing.faqs),
        JSON.stringify(data.required_documents ?? existing.required_documents),
        data.processing_time ?? existing.processing_time,
        data.charges ?? existing.charges,
        data.status ?? existing.status,
        id
      ]
    );
    return this.findById(id);
  },

  async remove(id) {
    const [result] = await db.query('DELETE FROM services WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = ServiceModel;
