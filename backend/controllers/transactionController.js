const db = require('../config/db');

const getTransactions = async (req, res) => {
    try {
        const [transactions] = await db.query(
            `SELECT t.*, s.symbol, s.name 
             FROM transactions t
             JOIN stocks s ON t.stock_id = s.id
             WHERE t.user_id = ?
             ORDER BY t.created_at DESC
             LIMIT 50`,
            [req.user.id]
        );
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
};

module.exports = { getTransactions };