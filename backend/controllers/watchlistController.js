const db = require('../config/db');

// Get user's watchlist
const getWatchlist = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT w.id, w.stock_id, s.symbol, s.name, s.price, w.added_at
             FROM watchlist w
             JOIN stocks s ON w.stock_id = s.id
             WHERE w.user_id = ?
             ORDER BY w.added_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch watchlist' });
    }
};

// Add stock to watchlist
const addToWatchlist = async (req, res) => {
    try {
        const { stock_id } = req.body;
        // If already in watchlist, ignore (INSERT IGNORE skips duplicate errors)
        await db.query(
            'INSERT IGNORE INTO watchlist (user_id, stock_id) VALUES (?, ?)',
            [req.user.id, stock_id]
        );
        res.json({ message: 'Added to watchlist' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to add to watchlist' });
    }
};

// Remove stock from watchlist
const removeFromWatchlist = async (req, res) => {
    try {
        const { stock_id } = req.body;
        await db.query(
            'DELETE FROM watchlist WHERE user_id = ? AND stock_id = ?',
            [req.user.id, stock_id]
        );
        res.json({ message: 'Removed from watchlist' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to remove from watchlist' });
    }
};

module.exports = { getWatchlist, addToWatchlist, removeFromWatchlist };