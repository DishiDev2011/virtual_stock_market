const db = require('../config/db');

const getPortfolio = async (req, res) => {
    try {
        // Call the stored procedure we created in schema.sql
        const [rows] = await db.query('CALL GetUserPortfolio(?)', [req.user.id]);
        // Stored procedures return results in rows[0]
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch portfolio' });
    }
};

module.exports = { getPortfolio };