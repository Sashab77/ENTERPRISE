const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { logAudit } = require('../utils/audit');

// POST /orders - submit order
router.post('/', authenticate, requireRole(['Orders Clerk','Branch Manager','Founder','CEO']), async (req, res) => {
  const { branch_id, amount, notes } = req.body;
  try {
    const [result] = await pool.query('INSERT INTO orders (branch_id, created_by, amount, notes) VALUES (?, ?, ?, ?)', [branch_id || null, req.user && req.user.userId || null, amount || null, notes || null]);
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [result.insertId]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'orders', action: 'create', targetId: result.insertId, details: rows[0], ip: req.ip });
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /orders - list
router.get('/', authenticate, requireRole(['Founder','CEO','Accounts Officer','Chief of Accounts','Branch Manager']), async (req, res) => {
  const branchId = req.query.branchId;
  const status = req.query.status;
  try {
    let sql = 'SELECT * FROM orders WHERE 1=1';
    const params = [];
    if (branchId) { sql += ' AND branch_id = ?'; params.push(branchId); }
    if (status) { sql += ' AND status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC LIMIT 500';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /orders/:id
router.get('/:id', authenticate, requireRole(['Founder','CEO','Accounts Officer','Chief of Accounts','Branch Manager','Orders Clerk']), async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// POST /orders/:id/approve
router.post('/:id/approve', authenticate, requireRole(['Accounts Officer','Chief of Accounts','Founder','CEO']), async (req, res) => {
  const id = req.params.id;
  try {
    const [r] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', ['approved', id]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'orders', action: 'approve', targetId: id, details: { body: req.body }, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// POST /orders/:id/decline
router.post('/:id/decline', authenticate, requireRole(['Accounts Officer','Chief of Accounts','Founder','CEO']), async (req, res) => {
  const id = req.params.id;
  try {
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', ['declined', id]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'orders', action: 'decline', targetId: id, details: { reason: req.body.reason || null }, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;
