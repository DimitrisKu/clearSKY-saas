const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key';

// Middleware: verify token
function verifyToken(req, res, next) {
  const token = req.header('X-OBSERVATORY-AUTH');
  if (!token) return res.status(401).json({ error: 'Missing token' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Middleware: allow only specific roles
function allowRoles(...roles) {
  return (req, res, next) => {
    const userRole = req.user?.role;
    if (!roles.includes(userRole)) {
      return res.status(403).json({ error: `Forbidden: Only [${roles.join(', ')}] allowed` });
    }
    next();
  };
}

// 💬 Public routes
app.use('/auth/login', createProxyMiddleware({
  target: 'http://users-service:3000',
  changeOrigin: true,
  pathRewrite: { '^/auth': '/api' }
}));

// 🔐 Protected: Register (only institution and admin allowed)
app.use('/auth/register', verifyToken, allowRoles('institution'), createProxyMiddleware({
  target: 'http://users-service:3000',
  changeOrigin: true,
  pathRewrite: { '^/auth': '/api' }
}));

// 🔐 Protected: Logout (any authenticated user)
app.use('/auth/logout', verifyToken, createProxyMiddleware({
  target: 'http://users-service:3000',
  changeOrigin: true,
  pathRewrite: { '^/auth': '/api' }
}));

app.listen(PORT, () => {
  console.log(`🛡️ API Gateway running at http://localhost:${PORT}`);
});
