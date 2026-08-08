const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const expressLayouts = require('express-ejs-layouts');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Session Middleware
app.use(session({
  name: 'mindvault_admin_sid',
  secret: process.env.SESSION_SECRET || 'super_secret_admin_key_mindvault',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // True on Railway, False on local
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 // 1 day (24 hours)
  }
}));

// Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// EJS View Engine for Admin Panel
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', require('./routes/noteRoutes'));
app.use('/api/ledger', require('./routes/ledgerRoutes'));
app.use('/api/udhaar', require('./routes/udhaarRoutes'));
app.use('/api/reminders', require('./routes/reminderRoutes'));
app.use('/api/sync', require('./routes/syncRoutes'));

// Serve uploads folder statically
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Admin Web Routes
app.use('/admin', adminRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'API is running' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = app;
