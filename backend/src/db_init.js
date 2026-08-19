const pool = require('./db');
const bcrypt = require('bcryptjs');
const config = require('./config');

async function initAuth() {
  const conn = await pool.getConnection();
  try {
    // Create auth_users table if not exists
    await conn.query(`
      CREATE TABLE IF NOT EXISTS auth_users (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255),
        role VARCHAR(100) DEFAULT 'Employee',
        employee_id BIGINT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // audit logs for HR/Finance actions
    await conn.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        actor_id BIGINT NULL,
        actor_role VARCHAR(100) NULL,
        module VARCHAR(100) NOT NULL,
        action VARCHAR(100) NOT NULL,
        target_id BIGINT NULL,
        details JSON NULL,
        ip VARCHAR(100) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // orders and invoices
    await conn.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        branch_id BIGINT NULL,
        created_by BIGINT NULL,
        amount DECIMAL(15,2) NULL,
        status VARCHAR(50) DEFAULT 'pending',
        notes TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        order_id BIGINT NULL,
        uploaded_by BIGINT NULL,
        file_path VARCHAR(1024) NULL,
        status VARCHAR(50) DEFAULT 'uploaded',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // reports (daily sales, crime alerts, HR notices)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        category VARCHAR(100) NOT NULL,
        branch_id BIGINT NULL,
        created_by BIGINT NULL,
        title VARCHAR(255) NULL,
        payload JSON NULL,
        status VARCHAR(50) DEFAULT 'submitted',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // leaves table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS leaves (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        employee_id BIGINT NOT NULL,
        leave_type VARCHAR(100) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status ENUM('pending','approved','declined') DEFAULT 'pending',
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        approved_by BIGINT DEFAULT NULL,
        approved_at TIMESTAMP NULL
      ) ENGINE=InnoDB;
    `);

    // Seed admin/founder user if not exists
    const [rows] = await conn.query('SELECT id FROM auth_users WHERE email = ?', [config.adminEmail]);
    if (rows.length === 0) {
      const hash = await bcrypt.hash(config.adminPassword, 10);
      await conn.query('INSERT INTO auth_users (email, password_hash, role) VALUES (?, ?, ?)', [config.adminEmail, hash, 'Founder']);
      console.log('Seeded admin user:', config.adminEmail);
    }
  } finally {
    conn.release();
  }
}

module.exports = { initAuth };
