const db = require('../config/db');

const User = {
  async findByUsername(username) {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await db.query('SELECT id, username, role FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  },
};

module.exports = User;
