const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const reportController = require('../controllers/report');

router.get('/', authenticate, reportController.index);

module.exports = router;
