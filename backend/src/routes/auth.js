const express = require('express');
const router = express.Router();
const { login, me, logout, register } = require('../controllers/auth');

router.post('/login', login);
router.get('/me', me);
router.post('/logout', logout);
router.post('/register', register);

module.exports = router;
