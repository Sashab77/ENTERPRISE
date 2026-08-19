const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/auth');

// POST /auth/login { email, password }
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const [rows] = await pool.query('SELECT id, email, password_hash, role, employee_id FROM auth_users WHERE email = ?', [email]);
  if (rows.length === 0) return res.status(401).json({ error: 'invalid credentials' });
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash || '');
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = generateToken({ userId: user.id, email: user.email, role: user.role, employeeId: user.employee_id });
  res.json({ token });
});

module.exports = router;
