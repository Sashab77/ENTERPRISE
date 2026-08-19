const poolDefault = require('../db');
const fs = require('fs');
const path = require('path');

function daysBetween(a, b) {
  const da = new Date(a);
  const db = new Date(b);
  return Math.max(0, Math.floor((db - da) / (1000 * 60 * 60 * 24)) + 1);
}

function daysInMonth(dateStr) {
  const d = new Date(dateStr);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

async function calculatePayroll({ employee_id, period_start, period_end, gross_amount, deductions }, pool = poolDefault) {
  // Determine gross_amount: prefer provided, otherwise derive from employee.salary pro-rated
  let gross = gross_amount != null ? parseFloat(gross_amount) : null;
  if (gross == null) {
    const [ers] = await pool.query('SELECT salary FROM employees WHERE id = ?', [employee_id]);
    if (ers.length === 0) throw new Error('employee not found');
    const salary = parseFloat(ers[0].salary) || 0;
    const periodDays = daysBetween(period_start, period_end);
    const dim = daysInMonth(period_start);
    gross = parseFloat(((salary * periodDays) / dim).toFixed(2));
  }

  // Compute deductions if not provided using simple rules
  let ded = deductions != null ? parseFloat(deductions) : null;
  if (ded == null) {
    const TAX_RATE = parseFloat(process.env.PAYROLL_TAX_RATE || '0.10');
    const PENSION_RATE = parseFloat(process.env.PAYROLL_PENSION_RATE || '0.05');
    ded = parseFloat((gross * (TAX_RATE + PENSION_RATE)).toFixed(2));
  }

  const net_amount = parseFloat((gross - ded).toFixed(2));
  const [result] = await pool.query('INSERT INTO payroll (employee_id, period_start, period_end, gross_amount, deductions, net_amount, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [employee_id, period_start, period_end, gross, ded, net_amount, 'calculated']);
  const [rows] = await pool.query('SELECT * FROM payroll WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function approvePayroll(id, userId, pool = poolDefault) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT * FROM payroll WHERE id = ? FOR UPDATE', [id]);
    if (rows.length === 0) throw new Error('not found');
    const p = rows[0];
    if (p.status !== 'calculated') throw new Error('invalid state');
    await conn.query('UPDATE payroll SET status = ? WHERE id = ?', ['approved', id]);
    await conn.commit();
    const [updated] = await pool.query('SELECT * FROM payroll WHERE id = ?', [id]);
    return updated[0];
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function payPayroll(id, pool = poolDefault) {
  const [result] = await pool.query('UPDATE payroll SET status = ? WHERE id = ? AND status = ?', ['paid', id, 'approved']);
  if (result.affectedRows === 0) throw new Error('not approved or not found');
  const [rows] = await pool.query('SELECT * FROM payroll WHERE id = ?', [id]);
  return rows[0];
}

async function generatePayslip(id, file_path, pool = poolDefault) {
  const [pRows] = await pool.query('SELECT * FROM payroll WHERE id = ?', [id]);
  if (pRows.length === 0) throw new Error('payroll not found');
  const [result] = await pool.query('INSERT INTO payslips (payroll_id, file_path) VALUES (?, ?)', [id, file_path]);
  const [rows] = await pool.query('SELECT * FROM payslips WHERE id = ?', [result.insertId]);
  return rows[0];
}

// Run payroll for period; defaultGross must be provided or will be 0
async function runPayroll({ period_start, period_end, branch_id = null, defaultGross = 0 }, pool = poolDefault) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let sql = 'SELECT id FROM employees WHERE status = ?';
    const params = ['active'];
    if (branch_id) { sql += ' AND branch_id = ?'; params.push(branch_id); }
    const [emps] = await conn.query(sql, params);
    const inserted = [];
    for (const e of emps) {
      const gross = parseFloat(defaultGross) || 0;
      const deductions = 0.00;
      const net = (gross - deductions).toFixed(2);
      const [r] = await conn.query('INSERT INTO payroll (employee_id, period_start, period_end, gross_amount, deductions, net_amount, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [e.id, period_start, period_end, gross, deductions, net, 'calculated']);
      inserted.push(r.insertId);
    }
    await conn.commit();
    return { count: inserted.length, ids: inserted };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { calculatePayroll, approvePayroll, payPayroll, generatePayslip, runPayroll };
