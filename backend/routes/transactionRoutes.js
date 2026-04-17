const express = require('express');
const router = express.Router();
const { getTransactions } = require('../controllers/transactionController');
const verifyToken = require('../middleware/authMiddleware');

router.get('/', verifyToken, getTransactions);

module.exports = router;