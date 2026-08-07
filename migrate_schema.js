const { Pool } = require('pg');

async function run() {
  const db = require('./src/config/db'); 

  try {
    await db.query(`ALTER TABLE notes DROP COLUMN IF EXISTS frontend_id`);
    await db.query(`ALTER TABLE notes ADD COLUMN frontend_id character varying`);
    await db.query(`UPDATE notes SET frontend_id = id`);
    try {
        await db.query(`ALTER TABLE notes ADD CONSTRAINT notes_frontend_user_unique UNIQUE (frontend_id, user_id)`);
    } catch (e) {
        if (!e.message.includes("already exists")) console.error(e);
    }

    await db.query(`ALTER TABLE ledger_entries DROP COLUMN IF EXISTS frontend_id`);
    await db.query(`ALTER TABLE ledger_entries ADD COLUMN frontend_id character varying`);
    await db.query(`UPDATE ledger_entries SET frontend_id = id`);
    try {
        await db.query(`ALTER TABLE ledger_entries ADD CONSTRAINT ledger_frontend_user_unique UNIQUE (frontend_id, user_id)`);
    } catch (e) {
        if (!e.message.includes("already exists")) console.error(e);
    }

    await db.query(`ALTER TABLE udhaar DROP COLUMN IF EXISTS frontend_id`);
    await db.query(`ALTER TABLE udhaar ADD COLUMN frontend_id character varying`);
    await db.query(`UPDATE udhaar SET frontend_id = id`);
    try {
        await db.query(`ALTER TABLE udhaar ADD CONSTRAINT udhaar_frontend_user_unique UNIQUE (frontend_id, user_id)`);
    } catch (e) {
        if (!e.message.includes("already exists")) console.error(e);
    }
    
    console.log("Schema updated successfully.");
  } catch(e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
