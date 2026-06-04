const Report = require('../models/report');

const index = async (req, res) => {
  try {
    const { from, to } = req.query;
    const data = await Report.getAll({ from, to });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { index };
