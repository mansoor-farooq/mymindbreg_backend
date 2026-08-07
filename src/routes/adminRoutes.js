const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const adminAuth = require('../middlewares/adminAuth');

// Public admin routes
router.get('/login', adminController.loginPage);
router.post('/login', adminController.login);
router.get('/logout', adminController.logout);

// Protected admin routes
router.use(adminAuth);

router.get('/', adminController.dashboard);
router.get('/users', adminController.usersList);
router.post('/users/:id/status', adminController.updateUserStatus);
router.post('/users/:id/license', adminController.updateUserLicense);
router.get('/users/:id/data', adminController.viewUserData);

module.exports = router;
