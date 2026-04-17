const db = require('../config/db');

// Get all stocks
const getAllStocks = async (req, res) => {
    try {
        const [stocks] = await db.query('SELECT * FROM stocks ORDER BY symbol');
        res.json(stocks);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stocks' });
    }
};

// Search stocks by symbol or name
const searchStocks = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);
        const [stocks] = await db.query(
            'SELECT * FROM stocks WHERE symbol LIKE ? OR name LIKE ? ORDER BY symbol',
            [`%${q}%`, `%${q}%`]
        );
        res.json(stocks);
    } catch (error) {
        res.status(500).json({ error: 'Search failed' });
    }
};

// Get one stock by ID
const getStockById = async (req, res) => {
    try {
        const [stocks] = await db.query('SELECT * FROM stocks WHERE id = ?', [req.params.id]);
        if (stocks.length === 0) return res.status(404).json({ error: 'Stock not found' });
        res.json(stocks[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stock' });
    }
};

// BUY stock
const buyStock = async (req, res) => {
    const userId = req.user.id;
    const { stock_id, quantity } = req.body;

    if (!stock_id || !quantity || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid stock_id or quantity' });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [stocks] = await connection.query('SELECT * FROM stocks WHERE id = ?', [stock_id]);
        if (stocks.length === 0) throw new Error('Stock not found');
        const stock = stocks[0];

        const totalCost = stock.price * quantity;

        const [users] = await connection.query('SELECT balance FROM users WHERE id = ?', [userId]);
        if (users[0].balance < totalCost) throw new Error('Insufficient balance');

        await connection.query(
            'INSERT INTO transactions (user_id, stock_id, type, quantity, price_per_share, total_amount) VALUES (?, ?, "buy", ?, ?, ?)',
            [userId, stock_id, quantity, stock.price, totalCost]
        );

        await connection.commit();
        res.json({
            message: `Successfully bought ${quantity} shares of ${stock.symbol}`,
            total_cost: totalCost
        });

    } catch (error) {
        await connection.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        connection.release();
    }
};

// SELL stock
const sellStock = async (req, res) => {
    const userId = req.user.id;
    const { stock_id, quantity } = req.body;

    if (!stock_id || !quantity || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid stock_id or quantity' });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [portfolio] = await connection.query(
            'SELECT quantity FROM portfolio WHERE user_id = ? AND stock_id = ?',
            [userId, stock_id]
        );
        if (portfolio.length === 0 || portfolio[0].quantity < quantity) {
            throw new Error('Not enough shares to sell');
        }

        const [stocks] = await connection.query('SELECT * FROM stocks WHERE id = ?', [stock_id]);
        const stock = stocks[0];
        const totalAmount = stock.price * quantity;

        await connection.query(
            'INSERT INTO transactions (user_id, stock_id, type, quantity, price_per_share, total_amount) VALUES (?, ?, "sell", ?, ?, ?)',
            [userId, stock_id, quantity, stock.price, totalAmount]
        );

        await connection.commit();
        res.json({
            message: `Successfully sold ${quantity} shares of ${stock.symbol}`,
            amount_received: totalAmount
        });

    } catch (error) {
        await connection.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        connection.release();
    }
};

// ─── PRICE SIMULATION ─────────────────────────────────────────────────────────
// Call this function to randomly move all stock prices up or down slightly
// It runs automatically every 10 seconds via the interval in server.js
const simulatePrices = async () => {
    try {
        const [stocks] = await db.query('SELECT id, price FROM stocks');
        for (const stock of stocks) {
            // Random change between -2% and +2%
            const changePercent = (Math.random() * 4 - 2) / 100;
            const newPrice = Math.max(1, parseFloat(stock.price) * (1 + changePercent));
            await db.query('UPDATE stocks SET price = ? WHERE id = ?', 
                [parseFloat(newPrice.toFixed(2)), stock.id]);
        }
    } catch (error) {
        console.error('Price simulation error:', error);
    }
};

module.exports = { getAllStocks, getStockById, buyStock, sellStock, searchStocks, simulatePrices };