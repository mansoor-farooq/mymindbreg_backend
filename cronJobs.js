const cron = require('node-cron');
const db = require('./src/config/db');

const setupCronJobs = () => {
  // Run everyday at midnight
  cron.schedule('0 0 * * *', async () => {
    console.log('Running auto-purge for soft-deleted items older than 30 days...');
    
    try {
      // Purge notes
      const notesResult = await db.query(`
        DELETE FROM notes 
        WHERE is_deleted = true AND deleted_at < NOW() - INTERVAL '30 days'
      `);
      console.log(`Purged ${notesResult.rowCount} notes.`);

      // Purge ledger entries
      const ledgerResult = await db.query(`
        DELETE FROM ledger_entries 
        WHERE is_deleted = true AND deleted_at < NOW() - INTERVAL '30 days'
      `);
      console.log(`Purged ${ledgerResult.rowCount} ledger entries.`);

      // Purge udhaar
      const udhaarResult = await db.query(`
        DELETE FROM udhaar 
        WHERE is_deleted = true AND deleted_at < NOW() - INTERVAL '30 days'
      `);
      console.log(`Purged ${udhaarResult.rowCount} udhaar entries.`);

      console.log('Auto-purge completed successfully.');
    } catch (err) {
      console.error('Error during auto-purge:', err);
    }
  });
};

module.exports = setupCronJobs;
