// This is the MAIN file of your backend
// It starts the server and connects all the routes

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();   // create an Express application

// --- MIDDLEWARE ---
// Middleware = functions that run on every request before it reaches your routes

// cors() allows requests from your React frontend (port 3000) to reach this server (port 5000)
// Without this, browsers block cross-origin requests for security
app.use(cors());

// express.json() means: if someone sends JSON data in a request body, parse it automatically
// Without this, req.body would be undefined
app.use(express.json());

// --- ROUTES ---
// These connect URL paths to the right handler files
// Example: any request to /api/auth/... goes to authRoutes
app.use('/api/auth',        require('./routes/authRoutes'));
app.use('/api/stocks',      require('./routes/stockRoutes'));
app.use('/api/portfolio',   require('./routes/portfolioRoutes'));
app.use('/api/transactions',require('./routes/transactionRoutes'));

// --- TEST ROUTE ---
// Visit http://localhost:5000/api/health in your browser to confirm server is running
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running fine!' });
});

// --- START SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});