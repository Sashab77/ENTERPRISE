const express = require('express');
const router = express.Router();
const pool = require('../db');
const { logAudit } = require('../utils/audit');
const multer = require('multer');
const { authenticate, authorize } = require('../middleware/auth');
const { requireRole, branchAccessForTargetEmployee } = require('../middleware/rbac');

const upload = multer({ dest: 'uploads/' });

// GET /employees - list (RBAC: Branch Manager, HR Officer, Founder)
router.get('/', authenticate, authorize(['Branch Manager','HR Officer','Founder','CEO']), async (req, res) => {
  const [rows] = await pool.query('SELECT id, employee_number, first_name, last_name, national_id, status, sector_id, branch_id, role_id FROM employees LIMIT 100');
  res.json(rows);
});

// GET /employees/:id
router.get('/:id', authenticate, authorize([]), async (req, res) => {
  const id = req.params.id;
  const [rows] = await pool.query('SELECT * FROM employees WHERE id = ?', [id]);
  if (rows.length === 0) return res.status(404).json({ error: 'not found' });
  res.json(rows[0]);
});

// POST /employees - create (HR Officer, Founder)
router.post('/', authenticate, authorize(['HR Officer','Founder']), upload.none(), async (req, res) => {
  const {
    sector_id, branch_id, role_id, first_name, last_name, national_id, date_of_birth, bank_name, bank_account_number, bank_branch
  } = req.body;
  if (!sector_id || !branch_id || !first_name || !last_name || !national_id) return res.status(400).json({ error: 'missing fields' });
  try {
    const [result] = await pool.query(`INSERT INTO employees (sector_id, branch_id, role_id, first_name, last_name, national_id, date_of_birth, bank_name, bank_account_number, bank_branch)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [sector_id, branch_id, role_id || null, first_name, last_name, national_id, date_of_birth || null, bank_name || null, bank_account_number || null, bank_branch || null]);
    const [rows] = await pool.query('SELECT * FROM employees WHERE id = ?', [result.insertId]);
    // audit
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'employees', action: 'create', targetId: result.insertId, details: rows[0], ip: req.ip });
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'insert failed', details: err.message });
  }
});

// PUT /employees/:id - update profile (owner or HR Officer/Branch Manager)
router.put('/:id', authenticate, upload.none(), async (req, res) => {
  const id = req.params.id;
  const { first_name, last_name, bank_name, bank_account_number, bank_branch } = req.body;
  // simple ownership check: allow if HR Officer/Founder or the employee themselves
  if (req.user.role !== 'HR Officer' && req.user.role !== 'Founder' && req.user.employee_id != id) {
    // allow branch manager too for their branch later
    if (req.user.role !== 'Branch Manager') return res.status(403).json({ error: 'forbidden' });
  }
  try {
    await pool.query('UPDATE employees SET first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name), bank_name = COALESCE(?, bank_name), bank_account_number = COALESCE(?, bank_account_number), bank_branch = COALESCE(?, bank_branch) WHERE id = ?', [first_name, last_name, bank_name, bank_account_number, bank_branch, id]);
    const [rows] = await pool.query('SELECT * FROM employees WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /employees/:id/attachments (upload files)
router.post('/:id/attachments', authenticate, authorize(['HR Officer','Founder','Branch Manager']), upload.single('file'), async (req, res) => {
  const id = req.params.id;
  const type = req.body.type || 'other';
  if (!req.file) return res.status(400).json({ error: 'file required' });
  try {
    await pool.query('INSERT INTO employee_attachments (employee_id, type, file_path) VALUES (?, ?, ?)', [id, type, req.file.path]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'employees', action: 'upload_attachment', targetId: id, details: { type, path: req.file.path }, ip: req.ip });
    res.json({ ok: true, path: req.file.path });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /employees/:id/lifecycle { action, effective_date, notes, to_branch_id, to_role_id }
router.post('/:id/lifecycle', authenticate, requireRole(['HR Officer','Founder','Branch Manager']), branchAccessForTargetEmployee(), async (req, res) => {
  const employeeId = req.params.id;
  const { action, effective_date, notes, to_branch_id, to_role_id } = req.body;
  const allowedActions = ['hire','transfer','promotion','demotion','suspension','termination','rehire'];
  if (!action || !allowedActions.includes(action)) return res.status(400).json({ error: 'invalid action' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT id, status, national_id, branch_id, role_id FROM employees WHERE id = ? FOR UPDATE', [employeeId]);
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'employee not found' });
    }
    const emp = rows[0];


    // business rule: prevent rehire after termination
    if (action === 'rehire' || action === 'hire') {
      if (emp.status === 'terminated') {
        await conn.rollback();
        return res.status(400).json({ error: 'Cannot rehire or hire an employee with terminated status' });
      }
    }

    // Apply action effects
    let updateFields = [];
    let updateValues = [];
    if (action === 'transfer') {
      if (!to_branch_id) { await conn.rollback(); return res.status(400).json({ error: 'to_branch_id required for transfer' }); }
      updateFields.push('branch_id = ?'); updateValues.push(to_branch_id);
    }
    if (action === 'promotion') {
      if (!to_role_id) { await conn.rollback(); return res.status(400).json({ error: 'to_role_id required for promotion' }); }
      updateFields.push('role_id = ?'); updateValues.push(to_role_id);
    }
    if (action === 'demotion') {
      if (!to_role_id) { await conn.rollback(); return res.status(400).json({ error: 'to_role_id required for demotion' }); }
      updateFields.push('role_id = ?'); updateValues.push(to_role_id);
    }
    if (action === 'suspension') {
      updateFields.push("status = 'suspended'");
    }
    if (action === 'termination') {
      updateFields.push("status = 'terminated'");
    }

    // If require_approval flag and requester not Founder, create pending history and skip applying changes
    const requireApproval = req.body.require_approval === 'true' || req.body.require_approval === true;
    if (requireApproval && req.user.role !== 'Founder') {
      // insert pending history with from_* recorded
      const [ins] = await conn.query('INSERT INTO employee_history (employee_id, action, from_branch_id, to_branch_id, from_role_id, to_role_id, effective_date, notes, requested_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [employeeId, action, emp.branch_id || null, to_branch_id || null, emp.role_id || null, to_role_id || null, effective_date || null, notes || null, req.user.employeeId || null, 'pending']);
      await conn.commit();
      await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'employees', action: action + '_requested', targetId: employeeId, details: { historyId: ins.insertId, effective_date, notes }, ip: req.ip });
      return res.json({ ok: true, message: 'action recorded pending approval' });
    }

    if (updateFields.length > 0) {
      const sql = `UPDATE employees SET ${updateFields.join(', ')} WHERE id = ?`;
      updateValues.push(employeeId);
      await conn.query(sql, updateValues);
    }

    // insert into employee_history (approved immediately)
    const [histRes] = await conn.query('INSERT INTO employee_history (employee_id, action, from_branch_id, to_branch_id, from_role_id, to_role_id, effective_date, notes, requested_by, approved_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [employeeId, action, emp.branch_id || null, to_branch_id || null, emp.role_id || null, to_role_id || null, effective_date || null, notes || null, req.user.employeeId || null, req.user.employeeId || null, 'approved']);

    await conn.commit();
    const [updated] = await pool.query('SELECT * FROM employees WHERE id = ?', [employeeId]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'employees', action: action + '_applied', targetId: employeeId, details: { historyId: histRes.insertId, effective_date, notes, to_branch_id, to_role_id }, ip: req.ip });
    res.json({ ok: true, employee: updated[0] });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// GET /employees/:id/history
router.get('/:id/history', authenticate, requireRole(['HR Officer','Founder','Branch Manager','CEO']), branchAccessForTargetEmployee(), async (req, res) => {
  const employeeId = req.params.id;
  try {
    const [rows] = await pool.query('SELECT * FROM employee_history WHERE employee_id = ? ORDER BY created_at DESC', [employeeId]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /employees/:id/history/:historyId/reverse
router.post('/:id/history/:historyId/reverse', authenticate, requireRole(['HR Officer','Founder']), async (req, res) => {
  const employeeId = req.params.id;
  const historyId = req.params.historyId;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [hrows] = await conn.query('SELECT * FROM employee_history WHERE id = ? AND employee_id = ? FOR UPDATE', [historyId, employeeId]);
    if (hrows.length === 0) { await conn.rollback(); return res.status(404).json({ error: 'history not found' }); }
    const h = hrows[0];

    // disallow reversing termination unless Founder
    if (h.action === 'termination' && req.user.role !== 'Founder') {
      await conn.rollback();
      return res.status(403).json({ error: 'Only Founder can reverse termination' });
    }

    // apply inverse operations for supported actions
    if (h.action === 'transfer') {
      // swap back to from_branch_id
      if (!h.from_branch_id) { await conn.rollback(); return res.status(400).json({ error: 'no from_branch recorded' }); }
      await conn.query('UPDATE employees SET branch_id = ? WHERE id = ?', [h.from_branch_id, employeeId]);
    } else if (h.action === 'promotion' || h.action === 'demotion') {
      if (!h.from_role_id) { await conn.rollback(); return res.status(400).json({ error: 'no from_role recorded' }); }
      await conn.query('UPDATE employees SET role_id = ? WHERE id = ?', [h.from_role_id, employeeId]);
    } else if (h.action === 'suspension') {
      await conn.query("UPDATE employees SET status = 'active' WHERE id = ?", [employeeId]);
    } else if (h.action === 'termination') {
      // reversal -> set status back to prior (assuming active)
      await conn.query("UPDATE employees SET status = 'active' WHERE id = ?", [employeeId]);
    } else {
      await conn.rollback();
      return res.status(400).json({ error: 'action reversal not supported for this action' });
    }

    // insert reversal record
    const reversalAction = 'reversal_of_' + h.action;
    await conn.query('INSERT INTO employee_history (employee_id, action, from_branch_id, to_branch_id, from_role_id, to_role_id, notes, effective_date, requested_by, approved_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [employeeId, reversalAction, h.to_branch_id || null, h.from_branch_id || null, h.to_role_id || null, h.from_role_id || null, req.body.notes || 'reversal performed', req.body.effective_date || null, req.user.employeeId || null, req.user.employeeId || null, 'approved']);

    await conn.commit();
    const [empRows] = await pool.query('SELECT * FROM employees WHERE id = ?', [employeeId]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'employees', action: 'history_reversal', targetId: employeeId, details: { reversedHistoryId: historyId }, ip: req.ip });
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

