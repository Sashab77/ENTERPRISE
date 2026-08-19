const pool = require('../db');

async function logAudit({ actorId = null, actorRole = null, action = '', module = '', targetId = null, details = null, ip = null }) {
  try {
    await pool.query(
      'INSERT INTO audit_logs (actor_id, actor_role, module, action, target_id, details, ip) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [actorId, actorRole, module, action, targetId, details ? JSON.stringify(details) : null, ip]
    );
  } catch (err) {
    console.error('audit log error:', err);
  }
}

module.exports = { logAudit };
