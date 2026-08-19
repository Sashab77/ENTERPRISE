const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  port: process.env.PORT || 3000,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'enterprise_hq'
  },
  jwtSecret: process.env.JWT_SECRET || 'change_me',
  adminEmail: process.env.ADMIN_EMAIL || 'founder@enterprise.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'founder_password'
};
