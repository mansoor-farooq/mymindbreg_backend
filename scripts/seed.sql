TRUNCATE users, admin_logs, notes, documents, annotations, ledger_entries, udhaar, reminders, bills RESTART IDENTITY CASCADE;

INSERT INTO users (full_name, email, password_hash, role, account_status, license_type) VALUES
('Test User', 'test@gmail.com', 'dummy_hash_for_sync', 'USER', 'ACTIVE', 'PRO'),
('Admin Mansoor', 'mansoorturk757@gmail.com', 'admin123', 'ADMIN', 'ACTIVE', 'LIFETIME');

-- Get the user IDs
DO $$
DECLARE
    test_user_id INTEGER;
BEGIN
    SELECT id INTO test_user_id FROM users WHERE email = 'test@gmail.com';

    -- Insert Notes
    INSERT INTO notes (id, frontend_id, user_id, title, description, type, category, is_favorite, created_at, updated_at) VALUES
    (gen_random_uuid()::varchar, gen_random_uuid()::varchar, test_user_id, 'Welcome to MindVault', 'This is a premium note-taking experience.', 'TEXT', 'Personal', true, NOW(), NOW()),
    (gen_random_uuid()::varchar, gen_random_uuid()::varchar, test_user_id, 'Q3 Business Plan', 'Expand marketing budget by 20% and launch the new ad campaign.', 'DOCUMENT', 'Business', false, NOW(), NOW()),
    (gen_random_uuid()::varchar, gen_random_uuid()::varchar, test_user_id, 'Daily Meeting Notes', 'Discussed the timeline for the new UI overhaul.', 'TEXT', 'Meeting', false, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
    (gen_random_uuid()::varchar, gen_random_uuid()::varchar, test_user_id, 'Voice Memo - Ideas', 'Recorded some thoughts on the way to work.', 'VOICE', 'Personal', true, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days');

    -- Insert Ledger Entries
    INSERT INTO ledger_entries (frontend_id, user_id, type, amount, category, note, date, is_recurring, created_at, updated_at) VALUES
    (gen_random_uuid()::varchar, test_user_id, 'INCOME', 150000.00, 'Salary', 'August Salary', NOW(), true, NOW(), NOW()),
    (gen_random_uuid()::varchar, test_user_id, 'EXPENSE', 5000.00, 'Food', 'Groceries', NOW(), false, NOW(), NOW()),
    (gen_random_uuid()::varchar, test_user_id, 'EXPENSE', 2000.00, 'Transport', 'Fuel', NOW() - INTERVAL '1 day', false, NOW(), NOW());

    -- Insert Bills
    INSERT INTO bills (id, user_id, title, amount, due_date, is_paid, category, created_at, updated_at) VALUES
    (gen_random_uuid()::varchar, test_user_id, 'Electricity Bill', 12000.00, NOW() + INTERVAL '5 days', false, 'Utilities', NOW(), NOW()),
    (gen_random_uuid()::varchar, test_user_id, 'Internet Bill', 3500.00, NOW() + INTERVAL '2 days', false, 'Utilities', NOW(), NOW());

    -- Insert Udhaar
    INSERT INTO udhaar (frontend_id, user_id, person_name, amount, type, due_date, is_settled, created_at, updated_at) VALUES
    (gen_random_uuid()::varchar, test_user_id, 'Ali', 5000.00, 'TO_RECEIVE', NOW() + INTERVAL '10 days', false, NOW(), NOW()),
    (gen_random_uuid()::varchar, test_user_id, 'Usman', 2000.00, 'TO_GIVE', NOW() + INTERVAL '15 days', false, NOW(), NOW());

END $$;
