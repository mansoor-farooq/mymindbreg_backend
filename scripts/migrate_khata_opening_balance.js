const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgres://postgres:12345678@localhost:5432/mindvault'
});

async function migrate() {
  try {
    console.log('Adding opening_balance to khata_customers if missing...');
    await pool.query(`
      ALTER TABLE khata_customers 
      ADD COLUMN IF NOT EXISTS opening_balance NUMERIC DEFAULT 0.00;
    `);
    console.log('✓ Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await pool.end();
  }
}

migrate();
