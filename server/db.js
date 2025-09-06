// server/db.js
const mysql = require('mysql2');
require('dotenv').config();

// Creează conexiunea
const connection = mysql.createConnection({
  host: process.env.DB_HOST, // de obicei 'localhost'
  user: process.env.DB_USER, // ex: 'root'
  password: process.env.DB_PASSWORD, // parola ta
  database: process.env.DB_NAME, // ex: 'iqr_crm'
});

// Testează conexiunea
connection.connect((err) => {
  if (err) {
    console.error('❌ Eroare la conectarea la MySQL:', err.message);
    return;
  }
  console.log('✅ Conectat la baza de date MySQL');
});

module.exports = connection;
