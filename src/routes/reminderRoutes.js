const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');

router.post('/', reminderController.addReminder);
router.get('/note/:note_id', reminderController.getRemindersByNote);
router.put('/:id/complete', reminderController.markCompleted);

module.exports = router;
