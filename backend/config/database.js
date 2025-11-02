const mysql = require('mysql2');
require('dotenv').config();


const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'billing_manager'
});


connection.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    console.log('Please check:');
    console.log('1. Is MySQL running?');
    console.log('2. Are database credentials correct?');
    console.log('3. Does the database exist?');
  } else {
    console.log('Connected to MySQL database successfully!');
    console.log(`Database: ${process.env.DB_NAME || 'billing_manager'}`);
  }
});

module.exports = connection;