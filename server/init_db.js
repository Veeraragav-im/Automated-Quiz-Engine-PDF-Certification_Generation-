const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function init() {
  // Connect without database first to create it
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Thayani2219',
    multipleStatements: true,
  });

  try {
    console.log('--- Creating Database ---');
    await connection.query('CREATE DATABASE IF NOT EXISTS quiz_engine;');
    await connection.query('USE quiz_engine;');
    
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('--- Running Schema ---');
    await connection.query(sql);
    console.log('✅ Database and Schema initialized successfully');
    
  } catch (err) {
    console.error('❌ DB Init error:', err.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

init();
