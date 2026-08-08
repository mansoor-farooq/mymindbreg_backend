const db = require('../config/db');

exports.syncData = async (req, res) => {
  console.log('Received sync request:', req.body);
  let { lastSyncAt, changes } = req.body;
  const userId = req.user.id;

  if (!changes) {
    return res.status(400).json({ error: 'Missing changes payload' });
  }

  try {
    // Get user from DB
    let result = await db.query(`SELECT * FROM users WHERE id = $1`, [userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const dbUser = result.rows[0];

    if (dbUser.account_status === 'BANNED' || dbUser.account_status === 'SUSPENDED') {
      return res.status(403).json({ error: `Account is ${dbUser.account_status}. Please contact support.` });
    }

    // Upsert Notes
    if (changes.notes && changes.notes.length > 0) {
      for (const note of changes.notes) {
        await db.query(`
          INSERT INTO notes (frontend_id, user_id, title, description, type, category, tags, is_favorite, is_deleted, deleted_at, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          ON CONFLICT (frontend_id) DO UPDATE SET
            title = EXCLUDED.title,
            description = EXCLUDED.description,
            is_favorite = EXCLUDED.is_favorite,
            is_deleted = EXCLUDED.is_deleted,
            deleted_at = EXCLUDED.deleted_at,
            updated_at = EXCLUDED.updated_at
        `, [
          note.id, userId, note.title, note.description, note.type, note.category, 
          note.tags || [], note.isFavorite, note.isDeleted, note.deletedAt || null,
          note.createdAt || new Date(), note.updatedAt || new Date()
        ]);
      }
    }

    // Upsert Ledger
    if (changes.ledger && changes.ledger.length > 0) {
      for (const entry of changes.ledger) {
        await db.query(`
          INSERT INTO ledger_entries (frontend_id, user_id, type, amount, category, note, date, is_recurring, created_at, updated_at, is_deleted, deleted_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          ON CONFLICT (frontend_id) DO UPDATE SET
            amount = EXCLUDED.amount,
            category = EXCLUDED.category,
            note = EXCLUDED.note,
            updated_at = EXCLUDED.updated_at,
            is_deleted = EXCLUDED.is_deleted,
            deleted_at = EXCLUDED.deleted_at
        `, [
          entry.id, userId, entry.type, entry.amount, entry.category, entry.note, 
          entry.date, entry.isRecurring, entry.createdAt || new Date(), entry.updatedAt || new Date(),
          entry.isDeleted || false, entry.deletedAt || null
        ]);
      }
    }

    // Upsert Udhaar
    if (changes.udhaar && changes.udhaar.length > 0) {
      for (const udhaar of changes.udhaar) {
        await db.query(`
          INSERT INTO udhaar (frontend_id, user_id, person_name, amount, type, due_date, is_settled, payments, note, created_at, updated_at, is_deleted, deleted_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
          ON CONFLICT (frontend_id) DO UPDATE SET
            is_settled = EXCLUDED.is_settled,
            payments = EXCLUDED.payments,
            updated_at = EXCLUDED.updated_at,
            is_deleted = EXCLUDED.is_deleted,
            deleted_at = EXCLUDED.deleted_at
        `, [
          udhaar.id, userId, udhaar.personName, udhaar.amount, udhaar.type, 
          udhaar.dueDate || null, udhaar.isSettled, JSON.stringify(udhaar.payments || []), 
          udhaar.note, udhaar.createdAt || new Date(), udhaar.updatedAt || new Date(),
          udhaar.isDeleted || false, udhaar.deletedAt || null
        ]);
      }
    }

    // Upsert Bills
    if (changes.bills && changes.bills.length > 0) {
      for (const bill of changes.bills) {
        await db.query(`
          INSERT INTO bills (id, user_id, title, amount, due_date, is_paid, category, note, created_at, updated_at, is_deleted, deleted_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title,
            amount = EXCLUDED.amount,
            due_date = EXCLUDED.due_date,
            is_paid = EXCLUDED.is_paid,
            category = EXCLUDED.category,
            note = EXCLUDED.note,
            updated_at = EXCLUDED.updated_at,
            is_deleted = EXCLUDED.is_deleted,
            deleted_at = EXCLUDED.deleted_at
        `, [
          bill.id, userId, bill.title, bill.amount, bill.dueDate, bill.isPaid,
          bill.category, bill.note, bill.createdAt || new Date(), bill.updatedAt || new Date(),
          bill.isDeleted, bill.deletedAt || null
        ]);
      }
    }

    // Upsert Khata Customers
    if (changes.khataCustomers && changes.khataCustomers.length > 0) {
      for (const customer of changes.khataCustomers) {
        await db.query(`
          INSERT INTO khata_customers (frontend_id, user_id, name, phone, address, opening_balance, created_at, updated_at, is_deleted, deleted_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          ON CONFLICT (frontend_id) DO UPDATE SET
            name = EXCLUDED.name,
            phone = EXCLUDED.phone,
            address = EXCLUDED.address,
            opening_balance = EXCLUDED.opening_balance,
            updated_at = EXCLUDED.updated_at,
            is_deleted = EXCLUDED.is_deleted,
            deleted_at = EXCLUDED.deleted_at
        `, [
          customer.id, userId, customer.name, customer.phone, customer.address,
          customer.openingBalance || 0,
          customer.createdAt || new Date(), customer.updatedAt || new Date(),
          customer.isDeleted || false, customer.deletedAt || null
        ]);
      }
    }

    // Upsert Khata Transactions
    if (changes.khataTransactions && changes.khataTransactions.length > 0) {
      for (const txn of changes.khataTransactions) {
        await db.query(`
          INSERT INTO khata_transactions (frontend_id, user_id, customer_id, type, amount, note, date, created_at, updated_at, is_deleted, deleted_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          ON CONFLICT (frontend_id) DO UPDATE SET
            customer_id = EXCLUDED.customer_id,
            type = EXCLUDED.type,
            amount = EXCLUDED.amount,
            note = EXCLUDED.note,
            date = EXCLUDED.date,
            updated_at = EXCLUDED.updated_at,
            is_deleted = EXCLUDED.is_deleted,
            deleted_at = EXCLUDED.deleted_at
        `, [
          txn.id, userId, txn.customerId, txn.type, txn.amount, txn.note, txn.date,
          txn.createdAt || new Date(), txn.updatedAt || new Date(),
          txn.isDeleted || false, txn.deletedAt || null
        ]);
      }
    }

    // Upsert Documents
    if (changes.documents && changes.documents.length > 0) {
      for (const doc of changes.documents) {
        const parentNoteRes = await db.query('SELECT id FROM notes WHERE frontend_id = $1', [doc.noteId]);
        if (parentNoteRes.rows.length === 0) {
          console.warn(`[Sync Warning] Parent Note ${doc.noteId} not found, skipping document ${doc.id}`);
          continue;
        }
        const noteId = parentNoteRes.rows[0].id;
        
        await db.query(`
          INSERT INTO documents (frontend_id, note_id, file_name, file_path, folder, total_pages, last_page_read, read_status, cover_thumbnail)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (frontend_id) DO UPDATE SET
            note_id = EXCLUDED.note_id,
            file_name = EXCLUDED.file_name,
            file_path = EXCLUDED.file_path,
            folder = EXCLUDED.folder,
            total_pages = EXCLUDED.total_pages,
            last_page_read = EXCLUDED.last_page_read,
            read_status = EXCLUDED.read_status,
            cover_thumbnail = EXCLUDED.cover_thumbnail
        `, [
          doc.id, noteId, doc.fileName, doc.filePath, doc.folder || 'Root',
          doc.totalPages || 0, doc.lastPageRead || 0, doc.readStatus || 'UNREAD', doc.coverThumbnail || null
        ]);
      }
    }

    // Upsert Annotations
    if (changes.annotations && changes.annotations.length > 0) {
      for (const ann of changes.annotations) {
        const parentDocRes = await db.query('SELECT id FROM documents WHERE frontend_id = $1', [ann.documentId]);
        if (parentDocRes.rows.length === 0) {
          console.warn(`[Sync Warning] Parent Document ${ann.documentId} not found, skipping annotation ${ann.id}`);
          continue;
        }
        const docId = parentDocRes.rows[0].id;

        await db.query(`
          INSERT INTO annotations (frontend_id, document_id, page_number, highlight_color, note_text, created_at)
          VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT (frontend_id) DO UPDATE SET
            document_id = EXCLUDED.document_id,
            page_number = EXCLUDED.page_number,
            highlight_color = EXCLUDED.highlight_color,
            note_text = EXCLUDED.note_text
        `, [
          ann.id, docId, ann.pageNumber, ann.highlightColor, ann.noteText || null, ann.createdAt || new Date()
        ]);
      }
    }

    // Upsert Reminders
    if (changes.reminders && changes.reminders.length > 0) {
      for (const rem of changes.reminders) {
        const parentNoteRes = await db.query('SELECT id FROM notes WHERE frontend_id = $1', [rem.noteId]);
        if (parentNoteRes.rows.length === 0) {
          console.warn(`[Sync Warning] Parent Note ${rem.noteId} not found, skipping reminder ${rem.id}`);
          continue;
        }
        const noteId = parentNoteRes.rows[0].id;

        await db.query(`
          INSERT INTO reminders (frontend_id, note_id, reminder_type, date_time, is_completed)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (frontend_id) DO UPDATE SET
            note_id = EXCLUDED.note_id,
            reminder_type = EXCLUDED.reminder_type,
            date_time = EXCLUDED.date_time,
            is_completed = EXCLUDED.is_completed
        `, [
          rem.id, noteId, rem.reminderType, rem.dateTime, rem.isCompleted || false
        ]);
      }
    }

    // Fetch changes from server that are newer than lastSyncAt
    let notesResult, docResult, annResult, remResult, ledgerResult, udhaarResult, billsResult, khataCustResult, khataTxnResult;
    if (lastSyncAt) {
      const syncDate = new Date(lastSyncAt);
      notesResult = await db.query('SELECT *, frontend_id as id FROM notes WHERE user_id = $1 AND updated_at > $2', [userId, syncDate]);
      docResult = await db.query('SELECT d.frontend_id as id, n.frontend_id as note_id, d.file_name, d.file_path, d.folder, d.total_pages, d.last_page_read, d.read_status, d.bookmarks, d.time_spent_minutes, d.cover_thumbnail FROM documents d JOIN notes n ON d.note_id = n.id WHERE n.user_id = $1', [userId]);
      annResult = await db.query('SELECT a.frontend_id as id, d.frontend_id as document_id, a.page_number, a.highlight_color, a.note_text, a.created_at FROM annotations a JOIN documents d ON a.document_id = d.id JOIN notes n ON d.note_id = n.id WHERE n.user_id = $1', [userId]);
      remResult = await db.query('SELECT r.frontend_id as id, n.frontend_id as note_id, r.reminder_type, r.date_time, r.is_completed, r.created_at FROM reminders r JOIN notes n ON r.note_id = n.id WHERE n.user_id = $1', [userId]);
      ledgerResult = await db.query('SELECT *, frontend_id as id FROM ledger_entries WHERE user_id = $1 AND updated_at > $2', [userId, syncDate]);
      udhaarResult = await db.query('SELECT *, frontend_id as id FROM udhaar WHERE user_id = $1 AND updated_at > $2', [userId, syncDate]);
      billsResult = await db.query('SELECT * FROM bills WHERE user_id = $1 AND updated_at > $2', [userId, syncDate]);
      khataCustResult = await db.query('SELECT *, frontend_id as id FROM khata_customers WHERE user_id = $1 AND updated_at > $2', [userId, syncDate]);
      khataTxnResult = await db.query('SELECT *, frontend_id as id FROM khata_transactions WHERE user_id = $1 AND updated_at > $2', [userId, syncDate]);
    } else {
      notesResult = await db.query('SELECT *, frontend_id as id FROM notes WHERE user_id = $1', [userId]);
      docResult = await db.query('SELECT d.frontend_id as id, n.frontend_id as note_id, d.file_name, d.file_path, d.folder, d.total_pages, d.last_page_read, d.read_status, d.bookmarks, d.time_spent_minutes, d.cover_thumbnail FROM documents d JOIN notes n ON d.note_id = n.id WHERE n.user_id = $1', [userId]);
      annResult = await db.query('SELECT a.frontend_id as id, d.frontend_id as document_id, a.page_number, a.highlight_color, a.note_text, a.created_at FROM annotations a JOIN documents d ON a.document_id = d.id JOIN notes n ON d.note_id = n.id WHERE n.user_id = $1', [userId]);
      remResult = await db.query('SELECT r.frontend_id as id, n.frontend_id as note_id, r.reminder_type, r.date_time, r.is_completed, r.created_at FROM reminders r JOIN notes n ON r.note_id = n.id WHERE n.user_id = $1', [userId]);
      ledgerResult = await db.query('SELECT *, frontend_id as id FROM ledger_entries WHERE user_id = $1', [userId]);
      udhaarResult = await db.query('SELECT *, frontend_id as id FROM udhaar WHERE user_id = $1', [userId]);
      billsResult = await db.query('SELECT * FROM bills WHERE user_id = $1', [userId]);
      khataCustResult = await db.query('SELECT *, frontend_id as id FROM khata_customers WHERE user_id = $1', [userId]);
      khataTxnResult = await db.query('SELECT *, frontend_id as id FROM khata_transactions WHERE user_id = $1', [userId]);
    }

    const mapToCamel = (rows) => rows.map(row => {
      const newRow = {};
      for (const key in row) {
        const camelKey = key.replace(/_([a-z])/g, g => g[1].toUpperCase());
        newRow[camelKey] = row[key];
      }
      if (newRow.payments && typeof newRow.payments === 'string') {
        try { newRow.payments = JSON.parse(newRow.payments); } catch (e) {}
      }
      return newRow;
    });

    const serverChanges = {
      notes: mapToCamel(notesResult.rows),
      documents: docResult ? mapToCamel(docResult.rows) : [],
      annotations: annResult ? mapToCamel(annResult.rows) : [],
      reminders: remResult ? mapToCamel(remResult.rows) : [],
      ledger: mapToCamel(ledgerResult.rows),
      udhaar: mapToCamel(udhaarResult.rows),
      bills: mapToCamel(billsResult.rows),
      khataCustomers: mapToCamel(khataCustResult.rows),
      khataTransactions: mapToCamel(khataTxnResult.rows),
      user: {
        status: dbUser.account_status,
        license: dbUser.license_type
      }
    };

    res.json(serverChanges);
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Server error during sync' });
  }
};

exports.uploadFile = async (req, res) => {
  try {
    const { noteId, type } = req.body;
    const userId = req.user.id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const path = `/uploads/${file.filename}`;

    // Update note in DB
    if (type === 'audio') {
      await db.query(`UPDATE notes SET voice_path = $1, updated_at = NOW() WHERE frontend_id = $2 AND user_id = $3`, [path, noteId, userId]);
    } else {
      await db.query(`UPDATE notes SET file_path = $1, updated_at = NOW() WHERE frontend_id = $2 AND user_id = $3`, [path, noteId, userId]);
    }

    res.json({ success: true, path });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Server error during file upload' });
  }
};
