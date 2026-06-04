const db = require('../config/db');

const Customer = {
  async getAll() {
    const [rows] = await db.query('SELECT * FROM customers ORDER BY id DESC');
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create(data) {
    const [result] = await db.query(
      `INSERT INTO customers (full_name, national_id, phone, email, address) VALUES (?, ?, ?, ?, ?)`,
      [data.full_name, data.national_id, data.phone, data.email || null, data.address || null]
    );
    return result.insertId;
  },

  async update(id, data) {
    const [result] = await db.query(
      `UPDATE customers SET full_name = ?, national_id = ?, phone = ?, email = ?, address = ? WHERE id = ?`,
      [data.full_name, data.national_id, data.phone, data.email || null, data.address || null, id]
    );
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await db.query('DELETE FROM customers WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = Customer;
