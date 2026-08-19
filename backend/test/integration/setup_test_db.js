const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function loadSqlFile(conn, filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  // naive split on ; but schema.sql should be mostly safe
  const statements = sql.split(/;\s*\n/).map(s => s.trim()).filter(s => s.length > 0);
  for (const stmt of statements) {
    await conn.query(stmt);
  }
}

async function setup() {
  const host = process.env.TEST_DB_HOST || '127.0.0.1';
  const user = process.env.TEST_DB_USER || 'root';
  const password = process.env.TEST_DB_PASSWORD || '';
  const database = process.env.TEST_DB_DATABASE || 'enterprise_test';

  const conn = await mysql.createConnection({ host, user, password });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await conn.changeUser({ database });

  const schemaPath = path.resolve(__dirname, '..', '..', 'db', 'schema.sql');
  await loadSqlFile(conn, schemaPath);
  console.log('Test DB setup complete');
  await conn.end();
}

if (require.main === module) {
  setup().catch(err => { console.error(err); process.exit(1); });
}

module.exports = { setup };
