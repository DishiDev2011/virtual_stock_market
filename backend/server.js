const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes        = require('./routes/authRoutes');
const stockRoutes       = require('./routes/stockRoutes');
const portfolioRoutes   = require('./routes/portfolioRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const watchlistRoutes   = require('./routes/watchlistRoutes');   // NEW

app.use('/api/auth',         authRoutes);
app.use('/api/stocks',       stockRoutes);
app.use('/api/portfolio',    portfolioRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/watchlist',    watchlistRoutes);                   // NEW

app.get('/api/health', (req, res) => res.json({ message: 'Server is running fine!' }));

// ─── PRICE SIMULATION ─────────────────────────────────────────────────────────
// Import the simulatePrices function and run it every 10 seconds
const { simulatePrices } = require('./controllers/stockController');
setInterval(simulatePrices, 10000);   // 10000ms = 10 seconds
console.log('Price simulation started — prices update every 10 seconds');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend server is running on http://localhost:${PORT}`));