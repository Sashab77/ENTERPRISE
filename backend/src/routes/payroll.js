const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const storage = require('../utils/storage');
const payrollService = require('../services/payrollService');
const { logAudit } = require('../utils/audit');

// POST /payroll/calculate
// Body: { employee_id, period_start, period_end, gross_amount, deductions }
router.post('/calculate', authenticate, requireRole(['Founder','CEO','HR Officer']), async (req, res) => {
  try {
    const p = await payrollService.calculatePayroll(req.body);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'payroll', action: 'calculate_preview', details: { input: req.body }, ip: req.ip });
    res.json(p);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /payroll/:id
router.get('/:id', authenticate, requireRole(['Founder','CEO','HR Officer','Branch Manager']), async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM payroll WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    const payrollRow = rows[0];
    const [payslips] = await pool.query('SELECT * FROM payslips WHERE payroll_id = ?', [payrollRow.id]);
    payrollRow.payslips = payslips;
    res.json(payrollRow);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /payroll?employeeId=123
router.get('/', authenticate, requireRole(['Founder','CEO','HR Officer','Branch Manager']), async (req, res) => {
  const employeeId = req.query.employeeId;
  try {
    let rows;
    if (employeeId) {
      [rows] = await pool.query('SELECT * FROM payroll WHERE employee_id = ? ORDER BY period_start DESC', [employeeId]);
    } else {
      [rows] = await pool.query('SELECT * FROM payroll ORDER BY period_start DESC LIMIT 200');
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /payroll/:id/approve
router.post('/:id/approve', authenticate, requireRole(['Founder','CEO']), async (req, res) => {
  const id = req.params.id;
  try {
    const p = await payrollService.approvePayroll(id, req.user.userId);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'payroll', action: 'approve', targetId: id, details: { payroll: p }, ip: req.ip });
    res.json(p);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /payroll/:id/pay
router.post('/:id/pay', authenticate, requireRole(['Founder','CEO']), async (req, res) => {
  const id = req.params.id;
  try {
    const p = await payrollService.payPayroll(id);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'payroll', action: 'pay', targetId: id, details: p, ip: req.ip });
    res.json(p);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /payroll/:id/generate_payslip
router.post('/:id/generate_payslip', authenticate, requireRole(['Founder','CEO','HR Officer']), upload.single('file'), async (req, res) => {
  const id = req.params.id;
  try {
    let filePath = req.body.file_path || null;
    if (req.file && req.file.buffer) {
      filePath = await storage.savePayslip(req.file.buffer, req.file.originalname || 'payslip.pdf');
    }
    const payslip = await payrollService.generatePayslip(id, filePath);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'payroll', action: 'generate_payslip', targetId: id, details: { payslip }, ip: req.ip });
    res.json(payslip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /payroll/export?from=YYYY-MM-DD&to=YYYY-MM-DD&employeeId=123
router.get('/export', authenticate, requireRole(['Founder','CEO','HR Officer']), async (req, res) => {
  const from = req.query.from;
  const to = req.query.to;
  const employeeId = req.query.employeeId;
  try {
    let sql = 'SELECT p.*, e.first_name, e.last_name FROM payroll p LEFT JOIN employees e ON p.employee_id = e.id WHERE 1=1';
    const params = [];
    if (from) { sql += ' AND p.period_start >= ?'; params.push(from); }
    if (to) { sql += ' AND p.period_end <= ?'; params.push(to); }
    if (employeeId) { sql += ' AND p.employee_id = ?'; params.push(employeeId); }
    sql += ' ORDER BY p.period_start DESC LIMIT 5000';
    const [rows] = await pool.query(sql, params);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=payroll_export_${Date.now()}.csv`);
    const header = 'payroll_id,employee_id,first_name,last_name,period_start,period_end,gross_amount,deductions,net_amount,status\n';
    const lines = rows.map(r => `${r.id},${r.employee_id},${(r.first_name||'')},${(r.last_name||'')},${r.period_start},${r.period_end},${r.gross_amount},${r.deductions},${r.net_amount},${r.status}`).join('\n');
    res.send(header + lines);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /payroll/run { period_start, period_end, branch_id, defaultGross }
router.post('/run', authenticate, requireRole(['Founder','CEO','HR Officer']), async (req, res) => {
  try {
    const result = await payrollService.runPayroll(req.body);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
