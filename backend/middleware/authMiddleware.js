// This middleware runs BEFORE protected routes
// It checks: "does this request have a valid login token?"
// If yes → allow the request through
// If no  → reject with 401 Unauthorized

const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // The token is sent in the request header like: "Authorization: Bearer <token>"
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
        return res.status(401).json({ error: 'No token provided' });
    }

    // Split "Bearer eyJhbGci..." → take the second part
    const token = authHeader.split(' ')[1];

    try {
        // Verify the token using our secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;  // attach user info to the request
        next();              // continue to the actual route handler
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

module.exports = verifyToken;