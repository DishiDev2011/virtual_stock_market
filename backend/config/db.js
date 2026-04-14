// This file creates the connection between Node.js and MySQL
// Think of it as the "phone line" between your server and your database

const mysql = require('mysql2');
require('dotenv').config();

// Create a "pool" of connections
// A pool means: instead of opening/closing a new connection for every request,
// we keep a few connections open and reuse them — much faster
const pool = mysql.createPool({
  host: process.env.DB_HOST,         // "localhost" — MySQL is on your own computer
  user: process.env.DB_USER,         // "root"
  password: process.env.DB_PASSWORD, // your MySQL password from .env
  database: process.env.DB_NAME,     // "stock_platform"
  waitForConnections: true,
  connectionLimit: 10,               // max 10 simultaneous connections
  queueLimit: 0
});

// .promise() means we can use async/await syntax — cleaner code
const db = pool.promise();

module.exports = db;