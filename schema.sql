-- Create Enum Types
CREATE TYPE note_type AS ENUM ('TEXT', 'VOICE', 'DOCUMENT');
CREATE TYPE read_status AS ENUM ('UNREAD', 'IN_PROGRESS', 'COMPLETED');
CREATE TYPE ledger_type AS ENUM ('INCOME', 'EXPENSE');
CREATE TYPE udhaar_type AS ENUM ('TO_GIVE', 'TO_RECEIVE');
CREATE TYPE reminder_type AS ENUM ('MEETING', 'STUDY', 'WORK', 'PERSONAL', 'EVENT');

-- Create Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    pin VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create Notes Table
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type note_type NOT NULL,
    voice_path VARCHAR(255),
    file_path VARCHAR(255),
    category VARCHAR(100) NOT NULL,
    tags TEXT[],
    reminder_date_time TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_favorite BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create Documents Table
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    note_id INTEGER REFERENCES notes(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    folder VARCHAR(100) NOT NULL,
    total_pages INTEGER NOT NULL,
    last_page_read INTEGER DEFAULT 0,
    read_status read_status DEFAULT 'UNREAD',
    bookmarks INTEGER[],
    time_spent_minutes INTEGER DEFAULT 0,
    cover_thumbnail VARCHAR(255)
);

-- Create Annotations Table
CREATE TABLE annotations (
    id SERIAL PRIMARY KEY,
    document_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    highlight_color VARCHAR(50) NOT NULL,
    note_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create LedgerEntries Table
CREATE TABLE ledger_entries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type ledger_type NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    note TEXT,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    is_recurring BOOLEAN DEFAULT FALSE,
    attached_photo_path VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create Udhaar Table
CREATE TABLE udhaar (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    person_name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    type udhaar_type NOT NULL,
    due_date TIMESTAMP WITH TIME ZONE,
    is_settled BOOLEAN DEFAULT FALSE,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create Reminders Table
CREATE TABLE reminders (
    id SERIAL PRIMARY KEY,
    note_id INTEGER REFERENCES notes(id) ON DELETE CASCADE,
    reminder_type reminder_type NOT NULL,
    date_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
