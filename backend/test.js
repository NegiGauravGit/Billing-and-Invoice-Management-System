// backend/test-db.js
const mysql = require('mysql2');

console.log('🧪 Testing Database Connection...\n');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'DON##1212', // Add your MySQL password here
  database: 'Billing_management'
});

connection.connect((err) => {
  if (err) {
    console.log('❌ CONNECTION FAILED:', err.message);
    console.log('\n🔧 TROUBLESHOOTING:');
    console.log('1. Check if MySQL is running: sudo service mysql start');
    console.log('2. Check your MySQL password');
    console.log('3. Create database: CREATE DATABASE billing_manager;');
    return;
  }
  
  console.log('✅ CONNECTED TO MYSQL!');
  
  // Test query
  connection.query('SHOW TABLES', (err, results) => {
    if (err) {
      console.log('❌ QUERY FAILED:', err.message);
    } else {
      console.log('✅ TABLES FOUND:', results.length);
      console.log('📊 Tables:', results.map(row => Object.values(row)[0]));
    }
    
    connection.end();
  });
});