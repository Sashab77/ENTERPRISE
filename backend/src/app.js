const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const bodyParser = require('express').json;
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const branchRoutes = require('./routes/branches');
const hrActions = require('./routes/hr_actions');
const payrollRoutes = require('./routes/payroll');
const attendanceRoutes = require('./routes/attendance');
const payslipRoutes = require('./routes/payslips');
const ordersRoutes = require('./routes/orders');
const invoicesRoutes = require('./routes/invoices');
const reportsRoutes = require('./routes/reports');
const leavesRoutes = require('./routes/leaves');
const { initAuth } = require('./db_init');

const app = express();
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser());

// health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/employees', employeeRoutes);
app.use('/branches', branchRoutes);
app.use('/hr/actions', hrActions);
app.use('/payroll', payrollRoutes);
app.use('/attendance', attendanceRoutes);
app.use('/payslips', payslipRoutes);
app.use('/orders', ordersRoutes);
app.use('/invoices', invoicesRoutes);
app.use('/reports', reportsRoutes);
app.use('/leaves', leavesRoutes);

// serve simple frontend for payslip downloads
const path = require('path');
app.use('/public', express.static(path.join(__dirname, '..', 'public')));

// Serve Angular frontend build (SPA)
const frontendDistPath = path.join(__dirname, '..', '..', 'frontend', 'dist', 'frontend');
app.use(express.static(frontendDistPath));

// SPA fallback: all non-API, non-asset routes serve index.html for Angular routing
app.get('*', (req, res) => {
  // Skip if it's an API route (already handled above)
  if (req.path.startsWith('/api') || req.path.startsWith('/auth') || req.path.startsWith('/employees') || 
      req.path.startsWith('/branches') || req.path.startsWith('/hr') || req.path.startsWith('/payroll') ||
      req.path.startsWith('/attendance') || req.path.startsWith('/payslips') || req.path.startsWith('/orders') ||
      req.path.startsWith('/invoices') || req.path.startsWith('/reports') || req.path.startsWith('/leaves') ||
      req.path.startsWith('/public') || req.path.startsWith('/health')) {
    // API/asset route — should have been handled already; 404
    return res.status(404).json({ error: 'Not found' });
  }
  // SPA route — serve index.html
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

// initialize DB-side auth helpers
initAuth().catch(err => console.error('db init error', err));

module.exports = app;
