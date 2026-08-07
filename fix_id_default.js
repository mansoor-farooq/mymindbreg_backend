const { Pool } = require('pg');

async function run() {
  const db = require('./src/config/db'); 

  try {
    await db.query(`ALTER TABLE notes ALTER COLUMN id SET DEFAULT gen_random_uuid()::varchar`);
    await db.query(`ALTER TABLE udhaar ALTER COLUMN id SET DEFAULT gen_random_uuid()::varchar`);
    await db.query(`ALTER TABLE ledger_entries ALTER COLUMN id SET DEFAULT gen_random_uuid()::varchar`);
    
    console.log("Id default updated successfully.");
  } catch(e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
