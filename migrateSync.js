const db = require('./src/config/db');

async function migrate() {
  try {
    console.log('Running migrations...');

    // Add updated_at to ledger_entries
    await db.query(`ALTER TABLE ledger_entries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP`);
    console.log('Added updated_at to ledger_entries');

    // Add updated_at and payments to udhaar
    await db.query(`ALTER TABLE udhaar ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP`);
    await db.query(`ALTER TABLE udhaar ADD COLUMN IF NOT EXISTS payments JSONB DEFAULT '[]'::jsonb`);
    console.log('Added updated_at and payments to udhaar');

    // Make sure notes has updated_at (it should from schema, but just in case)
    await db.query(`ALTER TABLE notes ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP`);
    console.log('Added updated_at to notes');

    console.log('Migrations completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
