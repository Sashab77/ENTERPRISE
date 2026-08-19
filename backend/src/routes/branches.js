const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

// POST /branches/:id/assign_manager { employee_id }
router.post('/:id/assign_manager', authenticate, requireRole(['Founder','HR Officer','CEO']), async (req, res) => {
  const branchId = req.params.id;
  const { employee_id } = req.body;
  if (!employee_id) return res.status(400).json({ error: 'employee_id required' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    // lock branch
    const [brows] = await conn.query('SELECT id, manager_employee_id FROM branches WHERE id = ? FOR UPDATE', [branchId]);
    if (brows.length === 0) { await conn.rollback(); return res.status(404).json({ error: 'branch not found' }); }

    const currentManagerId = brows[0].manager_employee_id;

    // demote previous manager if exists
    if (currentManagerId && currentManagerId !== parseInt(employee_id)) {
      // set role_id to NULL for previous manager
      await conn.query('UPDATE employees SET role_id = NULL WHERE id = ?', [currentManagerId]);
      // update auth_users role if present
      await conn.query("UPDATE auth_users SET role = 'Employee' WHERE employee_id = ?", [currentManagerId]);
    }

    // ensure 'Branch Manager' role exists in roles table
    let [rrows] = await conn.query("SELECT id FROM roles WHERE name = 'Branch Manager'");
    let roleId;
    if (rrows.length === 0) {
      const [ins] = await conn.query("INSERT INTO roles (name, description) VALUES ('Branch Manager', 'Auto-created role for branch managers')");
      roleId = ins.insertId;
    } else {
      roleId = rrows[0].id;
    }

    // assign role_id for new manager
    await conn.query('UPDATE employees SET role_id = ? WHERE id = ?', [roleId, employee_id]);

    // update auth_users if exists
    await conn.query("UPDATE auth_users SET role = 'Branch Manager', employee_id = ? WHERE employee_id = ?", [employee_id, employee_id]);

    // set branch manager
    await conn.query('UPDATE branches SET manager_employee_id = ? WHERE id = ?', [employee_id, branchId]);

    await conn.commit();
    res.json({ ok: true, branch_id: branchId, manager_employee_id: employee_id });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
