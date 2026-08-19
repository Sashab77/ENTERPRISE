const mysql = require('mysql2/promise');

async function teardown() {
  const host = process.env.TEST_DB_HOST || '127.0.0.1';
  const user = process.env.TEST_DB_USER || 'root';
  const password = process.env.TEST_DB_PASSWORD || '';
  const database = process.env.TEST_DB_DATABASE || 'enterprise_test';

  const conn = await mysql.createConnection({ host, user, password });
  await conn.query(`DROP DATABASE IF EXISTS \`${database}\``);
  console.log('Test DB torn down');
  await conn.end();
}

if (require.main === module) {
  teardown().catch(err => { console.error(err); process.exit(1); });
}

module.exports = { teardown };
