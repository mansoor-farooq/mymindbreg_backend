const db = require('../config/db');

class UdhaarModel {
  static async create(udhaarData) {
    const { user_id, person_name, amount, type, due_date, note } = udhaarData;
    const query = `
      INSERT INTO udhaar (user_id, person_name, amount, type, due_date, note)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const values = [user_id, person_name, amount, type, due_date, note];
    const { rows } = await db.query(query, values);
    return rows[0];
  }

  static async findByUserId(user_id) {
    const query = `SELECT * FROM udhaar WHERE user_id = $1 ORDER BY due_date ASC`;
    const { rows } = await db.query(query, [user_id]);
    return rows;
  }

  static async markSettled(id, user_id) {
    const query = `
      UPDATE udhaar SET is_settled = TRUE 
      WHERE id = $1 AND user_id = $2 
      RETURNING *;
    `;
    const { rows } = await db.query(query, [id, user_id]);
    return rows[0];
  }
}

module.exports = UdhaarModel;
