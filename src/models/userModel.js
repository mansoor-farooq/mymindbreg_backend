const db = require('../config/db');

class UserModel {
  // Find a user by Email
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const { rows } = await db.query(query, [email]);
    return rows[0];
  }

  // Create a new user
  static async create(userData) {
    const { full_name, email, password_hash } = userData;
    const query = `
      INSERT INTO users (full_name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, full_name, email, created_at;
    `;
    const values = [full_name, email, password_hash];
    const { rows } = await db.query(query, values);
    return rows[0];
  }

  // Get all users (Useful for Admin Panel)
  static async findAll() {
    const query = 'SELECT id, full_name, email, created_at FROM users ORDER BY created_at DESC';
    const { rows } = await db.query(query);
    return rows;
  }
}

module.exports = UserModel;
