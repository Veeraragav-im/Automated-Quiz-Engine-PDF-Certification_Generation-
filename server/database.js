// ============================================================
// database.js - MySQL Database Connection
// Node.js + Express Backend for QuizCert Engine
// MySQL: host=localhost, user=root, password=Thayani2219, db=quiz_engine
// ============================================================

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Thayani2219',
  database: 'quiz_engine',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    conn.release();
  } catch (err) {
    console.error('❌ MySQL connection error:', err.message);
    process.exit(1);
  }
}

testConnection();

module.exports = pool;
