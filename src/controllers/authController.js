const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const normalizeEmail = require('../utils/normalizeEmail');
const { withAuthLock } = require('../utils/authLock');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretmindvault';

// Structured Logger Helper
function logAuthEvent(level, action, email, reason, details = {}) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event: 'AUTH_AUDIT',
    level,
    action,
    email: normalizeEmail(email),
    reason,
    ...details
  };
  console.log(JSON.stringify(logEntry));
}

exports.register = async (req, res) => {
  const cleanEmail = normalizeEmail(req.body.email);
  const { full_name, password } = req.body;

  if (!cleanEmail || !password) {
    logAuthEvent('WARN', 'REGISTER_FAILED', cleanEmail, 'INVALID_INPUT');
    return res.status(400).json({ error: 'Email and password are required', reason: 'INVALID_INPUT' });
  }

  return withAuthLock(cleanEmail, async () => {
    try {
      const existingUser = await UserModel.findByEmail(cleanEmail);
      if (existingUser) {
        logAuthEvent('WARN', 'REGISTER_FAILED', cleanEmail, 'EMAIL_ALREADY_REGISTERED');
        return res.status(400).json({ error: 'Email already registered', reason: 'EMAIL_ALREADY_REGISTERED' });
      }

      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const newUser = await UserModel.create({ full_name, email: cleanEmail, password_hash });
      logAuthEvent('INFO', 'REGISTER_SUCCESS', cleanEmail, 'SUCCESS', { userId: newUser.id });

      return res.status(201).json({ message: 'User registered successfully', user: newUser });
    } catch (error) {
      logAuthEvent('ERROR', 'REGISTER_ERROR', cleanEmail, 'SERVER_ERROR', { error: error.message });
      return res.status(500).json({ error: 'Server error during registration', reason: 'SERVER_ERROR' });
    }
  });
};

exports.login = async (req, res) => {
  const cleanEmail = normalizeEmail(req.body.email);
  const { password } = req.body;

  if (!cleanEmail || !password) {
    logAuthEvent('WARN', 'LOGIN_FAILED', cleanEmail, 'INVALID_INPUT');
    return res.status(400).json({ error: 'Invalid email or password', reason: 'INVALID_INPUT' });
  }

  return withAuthLock(cleanEmail, async () => {
    try {
      const user = await UserModel.findByEmail(cleanEmail);
      if (!user) {
        logAuthEvent('WARN', 'LOGIN_FAILED', cleanEmail, 'USER_NOT_FOUND');
        return res.status(400).json({ error: 'Invalid email or password', reason: 'USER_NOT_FOUND' });
      }

      if (user.account_status === 'BANNED' || user.account_status === 'SUSPENDED') {
        logAuthEvent('WARN', 'LOGIN_FAILED', cleanEmail, `ACCOUNT_${user.account_status}`, { status: user.account_status });
        return res.status(403).json({ 
          error: `Account is ${user.account_status}. Please contact support.`,
          reason: `ACCOUNT_${user.account_status}` 
        });
      }

      let isMatch = await bcrypt.compare(password, user.password_hash);
      
      // If user registered offline and synced via syncLogin (dummy hash present), update hash upon valid first login
      if (!isMatch && user.password_hash === 'dummy_hash_for_sync') {
        const salt = await bcrypt.genSalt(10);
        const newHash = await bcrypt.hash(password, salt);
        await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, user.id]);
        isMatch = true;
        logAuthEvent('INFO', 'PASSWORD_HASH_UPGRADED', cleanEmail, 'OFFLINE_REGISTRATION_SYNCED');
      }

      if (!isMatch) {
        logAuthEvent('WARN', 'LOGIN_FAILED', cleanEmail, 'INVALID_PASSWORD');
        return res.status(400).json({ error: 'Invalid email or password', reason: 'INVALID_PASSWORD' });
      }

      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
      logAuthEvent('INFO', 'LOGIN_SUCCESS', cleanEmail, 'SUCCESS', { userId: user.id });

      return res.json({
        message: 'Login successful',
        token,
        user: { id: user.id, full_name: user.full_name, email: user.email, status: user.account_status }
      });
    } catch (error) {
      logAuthEvent('ERROR', 'LOGIN_ERROR', cleanEmail, 'SERVER_ERROR', { error: error.message });
      return res.status(500).json({ error: 'Server error during login', reason: 'SERVER_ERROR' });
    }
  });
};

exports.syncLogin = async (req, res) => {
  const cleanEmail = normalizeEmail(req.body.email);
  const { fullName } = req.body;

  if (!cleanEmail) {
    logAuthEvent('WARN', 'SYNC_LOGIN_FAILED', cleanEmail, 'INVALID_INPUT');
    return res.status(400).json({ error: 'Email is required', reason: 'INVALID_INPUT' });
  }

  return withAuthLock(cleanEmail, async () => {
    try {
      let user = await UserModel.findByEmail(cleanEmail);

      if (!user) {
        const result = await db.query(`
          INSERT INTO users (full_name, email, password_hash)
          VALUES ($1, $2, $3)
          ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
          RETURNING *
        `, [fullName || cleanEmail, cleanEmail, 'dummy_hash_for_sync']);
        user = result.rows[0];
        logAuthEvent('INFO', 'SYNC_LOGIN_CREATED_USER', cleanEmail, 'CREATED_OFFLINE_USER');
      }

      if (user.account_status === 'BANNED' || user.account_status === 'SUSPENDED') {
        logAuthEvent('WARN', 'SYNC_LOGIN_FAILED', cleanEmail, `ACCOUNT_${user.account_status}`);
        return res.status(403).json({ 
          error: `Account is ${user.account_status}. Please contact support.`,
          reason: `ACCOUNT_${user.account_status}`
        });
      }

      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
      logAuthEvent('INFO', 'SYNC_LOGIN_SUCCESS', cleanEmail, 'SUCCESS', { userId: user.id });

      return res.json({ token, user: { id: user.id, full_name: user.full_name, email: user.email, status: user.account_status } });
    } catch (error) {
      logAuthEvent('ERROR', 'SYNC_LOGIN_ERROR', cleanEmail, 'SERVER_ERROR', { error: error.message });
      return res.status(500).json({ error: 'Server error during sync login', reason: 'SERVER_ERROR' });
    }
  });
};

exports.checkStatus = async (req, res) => {
  const cleanEmail = normalizeEmail(req.body.email);
  if (!cleanEmail) {
    return res.status(400).json({ error: 'Email is required', reason: 'INVALID_INPUT' });
  }

  try {
    const user = await UserModel.findByEmail(cleanEmail);
    if (!user) {
      logAuthEvent('WARN', 'CHECK_STATUS_FAILED', cleanEmail, 'USER_NOT_FOUND');
      return res.status(404).json({ error: 'User not found', reason: 'USER_NOT_FOUND' });
    }
    return res.json({ status: user.account_status || 'ACTIVE' });
  } catch (error) {
    logAuthEvent('ERROR', 'CHECK_STATUS_ERROR', cleanEmail, 'SERVER_ERROR', { error: error.message });
    return res.status(500).json({ error: 'Server error during status check', reason: 'SERVER_ERROR' });
  }
};
