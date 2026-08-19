const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const attendanceService = require('../services/attendanceService');
const { logAudit } = require('../utils/audit');

// POST /attendance/checkin { employee_id, work_date, check_in }
router.post('/checkin', authenticate, requireRole(['Founder','CEO','Branch Manager','HR Officer']), async (req, res) => {
  try {
    const a = await attendanceService.checkin(req.body);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'attendance', action: 'checkin', targetId: a && a.id, details: a, ip: req.ip });
    res.json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /attendance/checkout { employee_id, work_date, check_out }
router.post('/checkout', authenticate, requireRole(['Founder','CEO','Branch Manager','HR Officer']), async (req, res) => {
  try {
    const a = await attendanceService.checkout(req.body);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'attendance', action: 'checkout', targetId: a && a.id, details: a, ip: req.ip });
    res.json(a);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /attendance?employeeId=123&from=2026-01-01&to=2026-01-31
router.get('/', authenticate, requireRole(['Founder','CEO','HR Officer','Branch Manager']), async (req, res) => {
  try {
    const rows = await attendanceService.listAttendance({ employeeId: req.query.employeeId, from: req.query.from, to: req.query.to });
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
