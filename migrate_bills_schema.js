const { Pool } = require('pg');

async function run() {
  const db = require('./src/config/db'); 

  try {
    await db.query(`ALTER TABLE bills DROP CONSTRAINT bills_pkey CASCADE`);
    await db.query(`ALTER TABLE bills ADD PRIMARY KEY (id, user_id)`);
    console.log("Bills Schema updated successfully.");
  } catch(e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
