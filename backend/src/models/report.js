const db = require('../config/db');

const Report = {
  async getAll({ from, to } = {}) {
    let sql = `
      SELECT
        c.full_name, c.national_id, c.phone, c.email, c.address,
        v.plate_number, v.brand, v.model, v.year, v.vehicle_type, v.purchase_price,
        r.id AS reservation_id, r.reservation_date, r.start_date, r.end_date,
        r.reservation_status, r.rental_date, r.return_fee, r.rental_status
      FROM reservation_rental r
      JOIN customers c ON r.customer_id = c.id
      JOIN vehicles v ON r.vehicle_id = v.id`
    const params = []

    if (from && to) {
      sql += ` WHERE r.reservation_date BETWEEN ? AND ?`
      params.push(from, to)
    } else if (from) {
      sql += ` WHERE r.reservation_date >= ?`
      params.push(from)
    } else if (to) {
      sql += ` WHERE r.reservation_date <= ?`
      params.push(to)
    }

    sql += ` ORDER BY r.id DESC`

    const [rows] = await db.query(sql, params);
    return rows;
  },
};

module.exports = Report;
