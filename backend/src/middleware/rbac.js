const pool = require('../db');

// role-based permissions map (can be extended)
const rolePermissions = {
  'Founder': { global: true },
  'CEO': { global: true },
  'HR Officer': { hr: true },
  'Chief of Accounts': { accounts: true },
  'Accounts Officer': { accounts: true },
  'Branch Manager': { branchManager: true },
  'Orders Clerk': { orders: true },
  'Employee': {}
};

// Middleware to require one of the roles
function requireRole(roles = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
    if (roles.length === 0) return next();
    if (roles.includes(req.user.role)) return next();
    return res.status(403).json({ error: 'Requires role: ' + roles.join(',') });
  };
}

// Middleware to check branch-level access. If user is Founder/CEO/HR Officer, allow.
// Otherwise, if user is Branch Manager, ensure manager's branch matches target branch.
function branchAccessForTargetEmployee() {
  return async (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
    const role = req.user.role || '';
    if (['Founder','CEO','HR Officer'].includes(role)) return next();

    // determine target employee's branch
    const targetEmployeeId = req.params.id;
    if (!targetEmployeeId) return res.status(400).json({ error: 'target employee id required' });
    try {
      const [rows] = await pool.query('SELECT branch_id FROM employees WHERE id = ?', [targetEmployeeId]);
      if (rows.length === 0) return res.status(404).json({ error: 'target employee not found' });
      const targetBranchId = rows[0].branch_id;

      // Branch Manager logic: find manager's employee record via req.user.employee_id
      if (role === 'Branch Manager' && req.user.employeeId) {
        const [mgrRows] = await pool.query('SELECT branch_id FROM employees WHERE id = ?', [req.user.employeeId]);
        if (mgrRows.length && mgrRows[0].branch_id === targetBranchId) return next();
      }

      return res.status(403).json({ error: 'Forbidden: branch mismatch or insufficient role' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'server error' });
    }
  };
}

module.exports = { rolePermissions, requireRole, branchAccessForTargetEmployee };

