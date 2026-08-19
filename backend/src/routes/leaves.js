const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { logAudit } = require('../utils/audit');

// POST /leaves/apply { employee_id, leave_type, start_date, end_date, notes }
router.post('/apply', authenticate, requireRole([]), async (req, res) => {
  const { employee_id, leave_type, start_date, end_date, notes } = req.body;
  if (!employee_id || !leave_type || !start_date || !end_date) return res.status(400).json({ error: 'missing fields' });
  try {
    const [result] = await pool.query('INSERT INTO leaves (employee_id, leave_type, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)', [employee_id, leave_type, start_date, end_date, 'pending']);
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [result.insertId]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'leaves', action: 'apply', targetId: result.insertId, details: { employee_id, leave_type, start_date, end_date, notes }, ip: req.ip });
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// GET /leaves?employeeId=123&status=pending
router.get('/', authenticate, requireRole(['Founder','CEO','HR Officer','Branch Manager']), async (req, res) => {
  try {
    const employeeId = req.query.employeeId;
    const status = req.query.status;
    let sql = 'SELECT * FROM leaves WHERE 1=1';
    const params = [];
    if (employeeId) { sql += ' AND employee_id = ?'; params.push(employeeId); }
    if (status) { sql += ' AND status = ?'; params.push(status); }
    sql += ' ORDER BY applied_at DESC LIMIT 500';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// GET /leaves/:id
router.get('/:id', authenticate, requireRole(['Founder','CEO','HR Officer','Branch Manager','Employee']), async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// POST /leaves/:id/approve
router.post('/:id/approve', authenticate, requireRole(['HR Officer','Founder','CEO','Branch Manager']), async (req, res) => {
  const id = req.params.id;
  try {
    await pool.query('UPDATE leaves SET status = ?, approved_by = ?, approved_at = NOW() WHERE id = ?', ['approved', req.user && req.user.userId || null, id]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'leaves', action: 'approve', targetId: id, details: req.body || null, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// POST /leaves/:id/decline
router.post('/:id/decline', authenticate, requireRole(['HR Officer','Founder','CEO','Branch Manager']), async (req, res) => {
  const id = req.params.id;
  try {
    await pool.query('UPDATE leaves SET status = ? WHERE id = ?', ['declined', id]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'leaves', action: 'decline', targetId: id, details: { reason: req.body.reason || null }, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;
