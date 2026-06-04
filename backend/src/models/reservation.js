const db = require('../config/db');

const Reservation = {
  async isOverlapping(vehicle_id, start_date, end_date, exclude_id = null) {
    const [rows] = await db.query(
      `SELECT COUNT(*) AS cnt FROM reservation_rental
       WHERE vehicle_id = ?
         AND reservation_status NOT IN ('cancelled', 'completed')
         AND start_date <= ?
         AND end_date >= ?
         ${exclude_id ? 'AND id != ?' : ''}`,
      exclude_id
        ? [vehicle_id, end_date, start_date, exclude_id]
        : [vehicle_id, end_date, start_date]
    );
    return rows[0].cnt > 0;
  },

  async getAll() {
    const [rows] = await db.query(
      `SELECT r.*, c.full_name AS customer_name, v.plate_number, v.brand, v.model
       FROM reservation_rental r
       LEFT JOIN customers c ON r.customer_id = c.id
       LEFT JOIN vehicles v ON r.vehicle_id = v.id
       ORDER BY r.id DESC`
    );
    return rows;
  },

  async getByUserId(userId) {
    const [rows] = await db.query(
      `SELECT r.*, c.full_name AS customer_name, v.plate_number, v.brand, v.model
       FROM reservation_rental r
       LEFT JOIN customers c ON r.customer_id = c.id
       LEFT JOIN vehicles v ON r.vehicle_id = v.id
       WHERE r.user_id = ?
       ORDER BY r.id DESC`,
      [userId]
    );
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query(
      `SELECT r.*, c.full_name AS customer_name, v.plate_number, v.brand, v.model
       FROM reservation_rental r
       LEFT JOIN customers c ON r.customer_id = c.id
       LEFT JOIN vehicles v ON r.vehicle_id = v.id
       WHERE r.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async create(data) {
    const overlapping = await this.isOverlapping(
      data.vehicle_id, data.start_date, data.end_date
    );
    if (overlapping) {
      const err = new Error('Vehicle is already reserved for the selected dates');
      err.status = 409;
      throw err;
    }

    const [result] = await db.query(
      `INSERT INTO reservation_rental (customer_id, vehicle_id, user_id, reservation_date, start_date, end_date, reservation_status, rental_date, return_fee, rental_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.customer_id, data.vehicle_id, data.user_id,
        data.reservation_date, data.start_date, data.end_date,
        data.reservation_status || 'pending',
        data.rental_date || null,
        data.return_fee || null,
        data.rental_status || 'reserved',
      ]
    );

    await db.query("UPDATE vehicles SET status = 'reserved' WHERE id = ?", [data.vehicle_id]);

    return result.insertId;
  },

  async confirm(id) {
    const [result] = await db.query(
      `UPDATE reservation_rental SET reservation_status = 'confirmed' WHERE id = ? AND reservation_status = 'pending'`,
      [id]
    );
    return result.affectedRows > 0;
  },

  async startRental(id) {
    const [result] = await db.query(
      `UPDATE reservation_rental SET rental_date = CURDATE(), rental_status = 'active' WHERE id = ? AND reservation_status = 'confirmed'`,
      [id]
    );
    if (result.affectedRows > 0) {
      const { vehicle_id } = await this.getById(id);
      await db.query("UPDATE vehicles SET status = 'rented' WHERE id = ?", [vehicle_id]);
    }
    return result.affectedRows > 0;
  },

  async completeRental(id, return_fee) {
    const [result] = await db.query(
      `UPDATE reservation_rental SET rental_status = 'completed', reservation_status = 'completed', return_fee = ? WHERE id = ? AND rental_status = 'active'`,
      [return_fee || null, id]
    );
    if (result.affectedRows > 0) {
      const { vehicle_id } = await this.getById(id);
      await db.query("UPDATE vehicles SET status = 'available' WHERE id = ?", [vehicle_id]);
    }
    return result.affectedRows > 0;
  },

  async cancel(id) {
    const record = await this.getById(id);
    if (!record) return false;

    const [result] = await db.query(
      `UPDATE reservation_rental SET reservation_status = 'cancelled', rental_status = 'cancelled' WHERE id = ? AND reservation_status IN ('pending', 'confirmed')`,
      [id]
    );
    if (result.affectedRows > 0 && record.vehicle_id) {
      await db.query("UPDATE vehicles SET status = 'available' WHERE id = ?", [record.vehicle_id]);
    }
    return result.affectedRows > 0;
  },
};

module.exports = Reservation;
