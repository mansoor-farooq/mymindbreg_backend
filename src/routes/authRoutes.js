const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/sync-login', authController.syncLogin);
router.post('/status', authController.checkStatus);

module.exports = router;
