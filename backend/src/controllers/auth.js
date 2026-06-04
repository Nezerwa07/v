const bcrypt = require('bcryptjs');
const User = require('../models/user');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const user = await User.findByUsername(username);

    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.role = user.role;

    res.json({
      message: 'Login successful',
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const me = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    res.json({
      id: req.session.userId,
      username: req.session.username,
      role: req.session.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
};

const register = async (req, res) => {
  try {
    const { password, full_name, national_id, phone, email, address } = req.body;

    if (!password || !full_name || !national_id || !phone) {
      return res.status(400).json({ message: 'Password, full name, national ID, and phone are required' });
    }

    const existing = await User.findByUsername(full_name);
    if (existing) {
      return res.status(409).json({ message: 'Full name already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const db = require('../config/db');

    await db.query(
      `INSERT INTO users (username, password, role) VALUES (?, ?, 'customer')`,
      [full_name, hashed]
    );

    await db.query(
      `INSERT INTO customers (full_name, national_id, phone, email, address) VALUES (?, ?, ?, ?, ?)`,
      [full_name, national_id, phone, email || null, address || null]
    );

    res.status(201).json({ message: 'Registration successful. You can now login.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'National ID already registered' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { login, me, logout, register };
