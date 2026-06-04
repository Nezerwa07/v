const Vehicle = require('../models/vehicle');

const index = async (req, res) => {
  try {
    const vehicles = await Vehicle.getAll();
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const available = async (req, res) => {
  try {
    const vehicles = await Vehicle.getAvailable();
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const show = async (req, res) => {
  try {
    const vehicle = await Vehicle.getById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const store = async (req, res) => {
  try {
    const { plate_number, brand, model, year, vehicle_type, purchase_price, status } = req.body;
    if (!plate_number || !brand || !model || !year || !vehicle_type || !purchase_price) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const id = await Vehicle.create(req.body);
    const vehicle = await Vehicle.getById(id);
    res.status(201).json(vehicle);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Plate number already exists' });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const update = async (req, res) => {
  try {
    const updated = await Vehicle.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Vehicle not found' });
    const vehicle = await Vehicle.getById(req.params.id);
    res.json(vehicle);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Plate number already exists' });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const destroy = async (req, res) => {
  try {
    const deleted = await Vehicle.delete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Vehicle not found' });
    res.json({ message: 'Vehicle deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { index, available, show, store, update, destroy };
