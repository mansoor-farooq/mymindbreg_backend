const ReminderModel = require('../models/reminderModel');

exports.addReminder = async (req, res) => {
  try {
    const { note_id, reminder_type, date_time } = req.body;
    
    const reminder = await ReminderModel.create({
      note_id,
      reminder_type,
      date_time
    });

    res.status(201).json({ message: 'Reminder created', reminder });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while creating reminder' });
  }
};

exports.getRemindersByNote = async (req, res) => {
  try {
    const { note_id } = req.params;
    const reminders = await ReminderModel.findByNoteId(note_id);
    res.json({ reminders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching reminders' });
  }
};

exports.markCompleted = async (req, res) => {
  try {
    const { id } = req.params;

    const completed = await ReminderModel.markCompleted(id);
    if (!completed) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    res.json({ message: 'Reminder marked as completed', reminder: completed });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while updating reminder' });
  }
};
