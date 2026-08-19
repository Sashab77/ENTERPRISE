const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { logAudit } = require('../utils/audit');

// POST /reports/daily_sales
router.post('/daily_sales', authenticate, requireRole(['Branch Manager','Accounts Officer','Chief of Accounts','Founder','CEO']), async (req, res) => {
  const { branch_id, date, sales_amount, notes } = req.body;
  if (!branch_id || !date || typeof sales_amount === 'undefined') return res.status(400).json({ error: 'branch_id, date, sales_amount required' });
  try {
    const payload = { date, sales_amount, notes };
    const [result] = await pool.query('INSERT INTO reports (category, branch_id, created_by, title, payload) VALUES (?, ?, ?, ?, ?)', ['daily_sales', branch_id, req.user && req.user.userId || null, `Daily sales ${date}`, JSON.stringify(payload)]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'reports', action: 'submit_daily_sales', targetId: result.insertId, details: payload, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM reports WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// POST /reports/crime_alert
router.post('/crime_alert', authenticate, requireRole(['Branch Manager','Founder','CEO']), async (req, res) => {
  const { branch_id, title, description, severity } = req.body;
  if (!branch_id || !title || !description) return res.status(400).json({ error: 'branch_id, title, description required' });
  try {
    const payload = { description, severity: severity || 'medium' };
    const [result] = await pool.query('INSERT INTO reports (category, branch_id, created_by, title, payload) VALUES (?, ?, ?, ?, ?)', ['crime_alert', branch_id, req.user && req.user.userId || null, title, JSON.stringify(payload)]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'reports', action: 'submit_crime_alert', targetId: result.insertId, details: payload, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM reports WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// POST /reports/hr_notice
router.post('/hr_notice', authenticate, requireRole(['HR Officer','Founder','CEO']), async (req, res) => {
  const { branch_id, title, message } = req.body;
  if (!title || !message) return res.status(400).json({ error: 'title and message required' });
  try {
    const payload = { message };
    const [result] = await pool.query('INSERT INTO reports (category, branch_id, created_by, title, payload) VALUES (?, ?, ?, ?, ?)', ['hr_notice', branch_id || null, req.user && req.user.userId || null, title, JSON.stringify(payload)]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'reports', action: 'submit_hr_notice', targetId: result.insertId, details: payload, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM reports WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// GET /reports - list
router.get('/', authenticate, requireRole(['Founder','CEO','Branch Manager','Accounts Officer','Chief of Accounts','HR Officer']), async (req, res) => {
  const category = req.query.category;
  const branchId = req.query.branchId;
  try {
    let sql = 'SELECT * FROM reports WHERE 1=1';
    const params = [];
    if (category) { sql += ' AND category = ?'; params.push(category); }
    if (branchId) { sql += ' AND branch_id = ?'; params.push(branchId); }
    sql += ' ORDER BY created_at DESC LIMIT 500';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// GET /reports/:id
router.get('/:id', authenticate, requireRole(['Founder','CEO','Branch Manager','Accounts Officer','Chief of Accounts','HR Officer']), async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM reports WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;
