const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// --- REGISTER ---
// What happens: user sends { name, email, password }
// We hash the password, save to DB, return success
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if email already exists
        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash the password — NEVER store plain text passwords
        // bcrypt turns "mypassword" into "$2a$10$xyz..." (unreadable)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert into database
        const [result] = await db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );

        res.status(201).json({ 
            message: 'Registration successful',
            userId: result.insertId 
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Server error during registration' });
    }
};

// --- LOGIN ---
// What happens: user sends { email, password }
// We check the password, if correct → send back a JWT token
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        const user = users[0];

        // Compare the entered password with the hashed one in DB
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        // Create a JWT token — like a temporary ID card
        // It expires in 7 days; the user must login again after that
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: { id: user.id, name: user.name, email: user.email, balance: user.balance }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
};

// --- GET ME ---
// Returns the logged-in user's data (used when app first loads)
const getMe = async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, name, email, balance, created_at FROM users WHERE id = ?',
            [req.user.id]
        );
        if (users.length === 0) return res.status(404).json({ error: 'User not found' });
        res.json(users[0]);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { register, login, getMe };