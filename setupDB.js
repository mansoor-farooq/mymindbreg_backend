const { Pool } = require('pg');
require('dotenv').config();

async function initDB() {
  const adminPool = new Pool({
    connectionString: 'postgres://postgres:12345678@localhost/postgres'
  });

  try {
    const res = await adminPool.query("SELECT 1 FROM pg_database WHERE datname = 'mindvault'");
    if (res.rowCount === 0) {
      console.log('Database mindvault does not exist. Creating...');
      await adminPool.query('CREATE DATABASE mindvault');
      console.log('Database mindvault created.');
    } else {
      console.log('Database mindvault already exists.');
    }
  } catch (err) {
    console.error('Error creating database:', err);
  } finally {
    await adminPool.end();
  }

  let connectionString = process.env.DATABASE_URL;
  if (connectionString && connectionString.includes('$DB_NAME')) {
    connectionString = connectionString.replace('$DB_NAME', process.env.DB_NAME || 'mindvault');
  }

  // Now connect to mindvault to run schema
  const dbPool = new Pool({
    connectionString: connectionString
  });

  const fs = require('fs');
  const path = require('path');
  
  try {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await dbPool.query(schema);
    console.log('Schema created successfully.');
  } catch (err) {
    console.error('Error running schema:', err);
  } finally {
    await dbPool.end();
  }
}

initDB();
