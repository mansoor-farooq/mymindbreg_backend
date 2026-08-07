require('dotenv').config();
const db = require('./src/config/db');

async function migrate() {
  try {
    console.log('Starting soft-delete migration...');
    
    // Add is_deleted and deleted_at to ledger_entries
    await db.query(`
      ALTER TABLE ledger_entries 
      ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;
    `);
    console.log('Added soft-delete columns to ledger_entries.');

    // Add is_deleted and deleted_at to udhaar
    await db.query(`
      ALTER TABLE udhaar 
      ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;
    `);
    console.log('Added soft-delete columns to udhaar.');

    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    process.exit(0);
  }
}

migrate();
