const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const vehicleController = require('../controllers/vehicle');

router.get('/', authenticate, vehicleController.index);
router.get('/available', authenticate, vehicleController.available);
router.get('/:id', authenticate, vehicleController.show);
router.post('/', authenticate, vehicleController.store);
router.put('/:id', authenticate, vehicleController.update);
router.delete('/:id', authenticate, vehicleController.destroy);

module.exports = router;
