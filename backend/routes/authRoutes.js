// This file defines WHICH URLs exist for authentication
// It connects URLs to controller functions

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const verifyToken = require('../middleware/authMiddleware');

// POST /api/auth/register  → handles new user signup
router.post('/register', register);

// POST /api/auth/login     → handles login, returns a JWT token
router.post('/login', login);

// GET  /api/auth/me        → returns logged-in user's info (protected route)
router.get('/me', verifyToken, getMe);

module.exports = router;