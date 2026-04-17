const express = require('express');
const router = express.Router();
const { 
    getAllStocks, 
    getStockById, 
    buyStock, 
    sellStock,
    searchStocks
} = require('../controllers/stockController');
const verifyToken = require('../middleware/authMiddleware');

router.get('/',           getAllStocks);
router.get('/search',     searchStocks);        // NEW: search stocks
router.get('/:id',        getStockById);
router.post('/buy',       verifyToken, buyStock);
router.post('/sell',      verifyToken, sellStock);

module.exports = router;