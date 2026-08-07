const db = require('../config/db');

module.exports = async (req, res, next) => {
  // Check if admin session exists
  if (req.session && req.session.adminId && 
     (req.session.adminRole === 'ADMIN' || req.session.adminRole === 'SUPER_ADMIN')) {
    try {
      // Live DB query to confirm admin status hasn't been revoked
      const result = await db.query('SELECT role, account_status FROM users WHERE id = $1', [req.session.adminId]);
      if (result.rows.length > 0) {
        const user = result.rows[0];
        if ((user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && user.account_status !== 'BANNED') {
          return next();
        }
      }
    } catch (err) {
      console.error('Admin Auth Middleware DB Error:', err);
    }
  }
  
  if (req.is('json') || req.headers.accept?.includes('application/json')) {
    return res.status(401).json({ error: 'Admin authentication required' });
  }
  
  // Not authenticated or insufficient privileges, redirect to admin login page
  res.redirect('/admin/login');
};
