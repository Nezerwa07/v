const db = require('../config/db');

const Vehicle = {
  async getAll() {
    const [rows] = await db.query('SELECT * FROM vehicles ORDER BY id DESC');
    return rows;
  },

  async getAvailable() {
    const [rows] = await db.query("SELECT * FROM vehicles WHERE status = 'available'");
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query('SELECT * FROM vehicles WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create(data) {
    const [result] = await db.query(
      `INSERT INTO vehicles (plate_number, brand, model, year, vehicle_type, purchase_price, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.plate_number, data.brand, data.model, data.year, data.vehicle_type, data.purchase_price, data.status || 'available']
    );
    return result.insertId;
  },

  async update(id, data) {
    const [result] = await db.query(
      `UPDATE vehicles SET plate_number = ?, brand = ?, model = ?, year = ?, vehicle_type = ?, purchase_price = ?, status = ? WHERE id = ?`,
      [data.plate_number, data.brand, data.model, data.year, data.vehicle_type, data.purchase_price, data.status, id]
    );
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await db.query('DELETE FROM vehicles WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = Vehicle;
