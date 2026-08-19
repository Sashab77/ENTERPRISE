const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

// GET /hr/actions/pending
router.get('/pending', authenticate, requireRole(['HR Officer','Founder']), async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT eh.*, e.first_name, e.last_name FROM employee_history eh LEFT JOIN employees e ON eh.employee_id = e.id WHERE eh.status = 'pending' ORDER BY eh.created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /hr/actions/:historyId/approve { approve: true|false, notes }
router.post('/:historyId/approve', authenticate, requireRole(['HR Officer','Founder']), async (req, res) => {
  const historyId = req.params.historyId;
  const approve = req.body.approve === true || req.body.approve === 'true';
  const notes = req.body.notes || null;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [hrows] = await conn.query('SELECT * FROM employee_history WHERE id = ? FOR UPDATE', [historyId]);
    if (hrows.length === 0) { await conn.rollback(); return res.status(404).json({ error: 'history not found' }); }
    const h = hrows[0];
    if (h.status !== 'pending') { await conn.rollback(); return res.status(400).json({ error: 'action is not pending' }); }

    if (!approve) {
      await conn.query('UPDATE employee_history SET status = ?, approval_notes = ?, approved_by = ? WHERE id = ?', ['declined', notes, req.user.employeeId || null, historyId]);
      await conn.commit();
      return res.json({ ok: true, status: 'declined' });
    }

    // apply the recorded action
    if (h.action === 'transfer') {
      await conn.query('UPDATE employees SET branch_id = ? WHERE id = ?', [h.to_branch_id, h.employee_id]);
    } else if (h.action === 'promotion' || h.action === 'demotion') {
      await conn.query('UPDATE employees SET role_id = ? WHERE id = ?', [h.to_role_id, h.employee_id]);
    } else if (h.action === 'suspension') {
      await conn.query("UPDATE employees SET status = 'suspended' WHERE id = ?", [h.employee_id]);
    } else if (h.action === 'termination') {
      await conn.query("UPDATE employees SET status = 'terminated' WHERE id = ?", [h.employee_id]);
    } else {
      await conn.rollback();
      return res.status(400).json({ error: 'unsupported action approval' });
    }

    await conn.query('UPDATE employee_history SET status = ?, approval_notes = ?, approved_by = ? WHERE id = ?', ['approved', notes, req.user.employeeId || null, historyId]);
    await conn.commit();
    const [empRows] = await pool.query('SELECT * FROM employees WHERE id = ?', [h.employee_id]);
    res.json({ ok: true, employee: empRows[0] });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
