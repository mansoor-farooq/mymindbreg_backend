const db = require('./src/config/db');

async function migrate() {
  try {
    console.log("Adding SUPER_ADMIN to user_role...");
    await db.query("ALTER TYPE user_role ADD VALUE 'SUPER_ADMIN';");
    console.log("Updated enum successfully.");
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log("SUPER_ADMIN already exists in enum.");
    } else {
      console.error(err);
    }
  }

  try {
    console.log("Setting mansoorturk757@gmail.com to SUPER_ADMIN...");
    await db.query("UPDATE users SET role = 'SUPER_ADMIN' WHERE email = 'mansoorturk757@gmail.com'");
    console.log("User updated successfully.");
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
}

migrate();
