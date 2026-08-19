const jwt = require('jsonwebtoken');
const config = require('../config');
const pool = require('../db');

function generateToken(payload) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: '8h' });
}

async function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    // attach user info
    req.user = payload;
    // optionally refresh user details from DB
    if (payload.userId) {
      const [rows] = await pool.query('SELECT id, email, role, employee_id FROM auth_users WHERE id = ?', [payload.userId]);
      if (rows.length) req.user = { ...req.user, ...rows[0] };
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function authorize(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
    if (allowedRoles.length === 0) return next();
    const role = req.user.role || '';
    if (allowedRoles.includes(role)) return next();
    return res.status(403).json({ error: 'Forbidden' });
  };
}

module.exports = { authenticate, authorize, generateToken };
