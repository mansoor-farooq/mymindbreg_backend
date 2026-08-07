const db = require('./src/config/db');

async function migrate() {
  try {
    console.log('Starting migration...');
    
    // Create ENUMs
    await db.query(`
      DO $$ BEGIN
          CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
      EXCEPTION
          WHEN duplicate_object THEN null;
      END $$;
    `);
    
    await db.query(`
      DO $$ BEGIN
          CREATE TYPE user_status AS ENUM ('ACTIVE', 'BANNED', 'SUSPENDED');
      EXCEPTION
          WHEN duplicate_object THEN null;
      END $$;
    `);

    await db.query(`
      DO $$ BEGIN
          CREATE TYPE license_type AS ENUM ('FREE', 'PRO', 'LIFETIME');
      EXCEPTION
          WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log('Types created or already exist.');

    // Add columns to users
    await db.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS role user_role DEFAULT 'USER',
      ADD COLUMN IF NOT EXISTS account_status user_status DEFAULT 'ACTIVE',
      ADD COLUMN IF NOT EXISTS license_type license_type DEFAULT 'FREE',
      ADD COLUMN IF NOT EXISTS license_expiry TIMESTAMP WITH TIME ZONE;
    `);
    console.log('Users table updated.');

    // Create admin_logs table
    await db.query(`
      CREATE TABLE IF NOT EXISTS admin_logs (
          id SERIAL PRIMARY KEY,
          admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
          target_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          action VARCHAR(255) NOT NULL,
          details TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('admin_logs table created.');
    
    // Create default admin user
    await db.query(`
      INSERT INTO users (full_name, email, password_hash, role, license_type)
      VALUES ('Super Admin', 'admin@mindvault.com', 'admin123', 'ADMIN', 'LIFETIME')
      ON CONFLICT (email) DO UPDATE SET role = 'ADMIN', license_type = 'LIFETIME';
    `);
    console.log('Default admin created (admin@mindvault.com).');

    console.log('Migration completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
