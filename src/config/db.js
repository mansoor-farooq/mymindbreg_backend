const { Pool } = require('pg');
require('dotenv').config();

let connectionString = process.env.DATABASE_URL;
if (connectionString && connectionString.includes('$DB_NAME')) {
  connectionString = connectionString.replace('$DB_NAME', process.env.DB_NAME || 'mindvault');
}

// Create a new PostgreSQL connection pool
const pool = new Pool({
  connectionString: connectionString || `postgres://${process.env.DB_USER || 'postgres'}:${process.env.DB_PASSWORD || 'postgres'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'mindvault'}`,
});

// Test the connection
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error acquiring client', err.stack);
  }
  console.log('Database connected successfully');
  release();
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
