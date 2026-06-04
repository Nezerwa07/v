require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await conn.query(schema);
    console.log('Database and tables created');

    await conn.query('USE ' + process.env.DB_NAME);

    const adminPass = await bcrypt.hash('admin123', 10);
    const customerPass = await bcrypt.hash('customer123', 10);

    await conn.query(
      `INSERT INTO users (username, password, role) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE password = VALUES(password)`,
      ['admin', adminPass, 'admin']
    );

    await conn.query(
      `INSERT INTO users (username, password, role) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE password = VALUES(password)`,
      ['customer', customerPass, 'customer']
    );

    await conn.query(
      `INSERT IGNORE INTO customers (full_name, national_id, phone, email, address) VALUES (?, ?, ?, ?, ?)`,
      ['customer', '0000000000000', '0780000000', 'customer@vrs.com', 'Default Address']
    );

    console.log('Default users seeded successfully');
    console.log('Admin     -> username: admin     | password: admin123');
    console.log('Customer  -> username: customer  | password: customer123');
  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    await conn.end();
  }
}

seed();
