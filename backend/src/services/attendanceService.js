const poolDefault = require('../db');

async function checkin({ employee_id, work_date, check_in }, pool = poolDefault) {
  const [result] = await pool.query('INSERT INTO attendance (employee_id, work_date, check_in, status) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE check_in = VALUES(check_in), status = VALUES(status)', [employee_id, work_date, check_in || null, 'present']);
  // When insertId is 0 (duplicate update), try to fetch row by employee/work_date
  const id = result.insertId && result.insertId > 0 ? result.insertId : null;
  if (id) {
    const [rows] = await pool.query('SELECT * FROM attendance WHERE id = ?', [id]);
    return rows[0];
  }
  const [rows] = await pool.query('SELECT * FROM attendance WHERE employee_id = ? AND work_date = ?', [employee_id, work_date]);
  return rows[0];
}

async function checkout({ employee_id, work_date, check_out }, pool = poolDefault) {
  const [rows] = await pool.query('SELECT * FROM attendance WHERE employee_id = ? AND work_date = ?', [employee_id, work_date]);
  if (rows.length === 0) throw new Error('checkin not found');
  await pool.query('UPDATE attendance SET check_out = ?, status = ? WHERE employee_id = ? AND work_date = ?', [check_out || null, 'present', employee_id, work_date]);
  const [updated] = await pool.query('SELECT * FROM attendance WHERE employee_id = ? AND work_date = ?', [employee_id, work_date]);
  return updated[0];
}

async function listAttendance({ employeeId = null, from = null, to = null }, pool = poolDefault) {
  let sql = 'SELECT * FROM attendance WHERE 1=1';
  const params = [];
  if (employeeId) { sql += ' AND employee_id = ?'; params.push(employeeId); }
  if (from) { sql += ' AND work_date >= ?'; params.push(from); }
  if (to) { sql += ' AND work_date <= ?'; params.push(to); }
  sql += ' ORDER BY work_date DESC LIMIT 1000';
  const [rows] = await pool.query(sql, params);
  return rows;
}

module.exports = { checkin, checkout, listAttendance };
