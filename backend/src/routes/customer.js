const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const customerController = require('../controllers/customer');

router.get('/', authenticate, customerController.index);
router.get('/:id', authenticate, customerController.show);
router.post('/', authenticate, customerController.store);
router.put('/:id', authenticate, customerController.update);
router.delete('/:id', authenticate, customerController.destroy);

module.exports = router;
