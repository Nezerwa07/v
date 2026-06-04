const Customer = require('../models/customer');

const index = async (req, res) => {
  try {
    const customers = await Customer.getAll();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const show = async (req, res) => {
  try {
    const customer = await Customer.getById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const store = async (req, res) => {
  try {
    const { full_name, national_id, phone } = req.body;
    if (!full_name || !national_id || !phone) {
      return res.status(400).json({ message: 'Full name, national ID, and phone are required' });
    }
    const id = await Customer.create(req.body);
    const customer = await Customer.getById(id);
    res.status(201).json(customer);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'National ID already exists' });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const update = async (req, res) => {
  try {
    const updated = await Customer.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Customer not found' });
    const customer = await Customer.getById(req.params.id);
    res.json(customer);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'National ID already exists' });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const destroy = async (req, res) => {
  try {
    const deleted = await Customer.delete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Customer deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { index, show, store, update, destroy };
