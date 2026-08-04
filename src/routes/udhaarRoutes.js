const express = require('express');
const router = express.Router();
const udhaarController = require('../controllers/udhaarController');

router.post('/', udhaarController.addUdhaar);
router.get('/user/:user_id', udhaarController.getUdhaars);
router.put('/:id/settle', udhaarController.settleUdhaar);

module.exports = router;
