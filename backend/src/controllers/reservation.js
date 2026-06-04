const Reservation = require('../models/reservation');

const index = async (req, res) => {
  try {
    const reservations = await Reservation.getAll();
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const myReservations = async (req, res) => {
  try {
    const reservations = await Reservation.getByUserId(req.session.userId);
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const show = async (req, res) => {
  try {
    const reservation = await Reservation.getById(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const store = async (req, res) => {
  try {
    let { customer_id, vehicle_id, start_date, end_date } = req.body;

    if (req.session.role === 'customer') {
      const db = require('../config/db');
      const [rows] = await db.query('SELECT id FROM customers WHERE full_name = ?', [req.session.username]);
      customer_id = rows[0]?.id;
      if (!customer_id) return res.status(400).json({ message: 'Customer profile not found' });
    }

    if (!customer_id || !vehicle_id || !start_date || !end_date) {
      return res.status(400).json({ message: 'Customer, vehicle, start date, and end date are required' });
    }
    const id = await Reservation.create({ ...req.body, customer_id, user_id: req.session.userId });
    const reservation = await Reservation.getById(id);
    res.status(201).json(reservation);
  } catch (error) {
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Server error' });
  }
};

const confirm = async (req, res) => {
  try {
    const done = await Reservation.confirm(req.params.id);
    if (!done) return res.status(400).json({ message: 'Cannot confirm. Reservation must be pending.' });
    const reservation = await Reservation.getById(req.params.id);
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const start = async (req, res) => {
  try {
    const done = await Reservation.startRental(req.params.id);
    if (!done) return res.status(400).json({ message: 'Cannot start. Reservation must be confirmed.' });
    const reservation = await Reservation.getById(req.params.id);
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const complete = async (req, res) => {
  try {
    const { return_fee } = req.body;
    const done = await Reservation.completeRental(req.params.id, return_fee);
    if (!done) return res.status(400).json({ message: 'Cannot complete. Rental must be active.' });
    const reservation = await Reservation.getById(req.params.id);
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const cancel = async (req, res) => {
  try {
    const done = await Reservation.cancel(req.params.id);
    if (!done) return res.status(400).json({ message: 'Cannot cancel. Only pending or confirmed reservations can be cancelled.' });
    const reservation = await Reservation.getById(req.params.id);
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { index, myReservations, show, store, confirm, start, complete, cancel };
