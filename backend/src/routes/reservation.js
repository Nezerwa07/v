const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const reservationController = require('../controllers/reservation');

router.get('/', authenticate, reservationController.index);
router.get('/my', authenticate, reservationController.myReservations);
router.get('/:id', authenticate, reservationController.show);
router.post('/', authenticate, reservationController.store);
router.put('/:id/confirm', authenticate, reservationController.confirm);
router.put('/:id/start', authenticate, reservationController.start);
router.put('/:id/complete', authenticate, reservationController.complete);
router.put('/:id/cancel', authenticate, reservationController.cancel);

module.exports = router;
