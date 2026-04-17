const express = require('express');
const router = express.Router();
const { getWatchlist, addToWatchlist, removeFromWatchlist } = require('../controllers/watchlistController');
const verifyToken = require('../middleware/authMiddleware');

router.get('/',         verifyToken, getWatchlist);
router.post('/add',     verifyToken, addToWatchlist);
router.delete('/remove',verifyToken, removeFromWatchlist);

module.exports = router;