const db = require('../config/db');

class ReminderModel {
  static async create(reminderData) {
    const { note_id, reminder_type, date_time } = reminderData;
    const query = `
      INSERT INTO reminders (note_id, reminder_type, date_time)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const values = [note_id, reminder_type, date_time];
    const { rows } = await db.query(query, values);
    return rows[0];
  }

  static async findByNoteId(note_id) {
    const query = `SELECT * FROM reminders WHERE note_id = $1 ORDER BY date_time ASC`;
    const { rows } = await db.query(query, [note_id]);
    return rows;
  }

  static async markCompleted(id) {
    const query = `
      UPDATE reminders SET is_completed = TRUE 
      WHERE id = $1
      RETURNING *;
    `;
    const { rows } = await db.query(query, [id]);
    return rows[0];
  }
}

module.exports = ReminderModel;
