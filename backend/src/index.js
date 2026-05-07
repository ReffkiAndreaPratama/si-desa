const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { testConnection } = require('./config/database');
const authRoutes = require('./routes/auth');
const citizenRoutes = require('./routes/citizens');
const newsRoutes = require('./routes/news');
const documentRoutes = require('./routes/documents');
const villageRoutes = require('./routes/village');

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Simple rate limiter for login
const loginAttempts = new Map();
const rateLimit = (maxAttempts, windowMs) => (req, res, next) => {
  const key = req.ip;
  const now = Date.now();
  const attempts = loginAttempts.get(key) || [];
  const recent = attempts.filter(t => now - t < windowMs);
  if (recent.length >= maxAttempts) {
    return res.status(429).json({ success: false, message: 'Terlalu banyak percobaan login. Coba lagi dalam beberapa menit.' });
  }
  recent.push(now);
  loginAttempts.set(key, recent);
  next();
};

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL || 'http://localhost:3000'
    : '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Routes
app.use('/api/auth', rateLimit(10, 15 * 60 * 1000), authRoutes);
app.use('/api/citizens', citizenRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/village', villageRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({
  status: 'ok',
  message: 'SI Desa API is running',
  timestamp: new Date().toISOString(),
}));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' }));

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ success: false, message: err.message || 'Terjadi kesalahan server.' });
});

// Start server
testConnection().then(() => {
  app.listen(PORT, () => {
    console.log('');
    console.log('🏡 ================================');
    console.log('   Sistem Informasi Desa');
    console.log('================================');
    console.log(`🚀 Server    : http://localhost:${PORT}`);
    console.log(`📊 API       : http://localhost:${PORT}/api`);
    console.log(`🔐 Login     : admin / password`);
    console.log('================================');
    console.log('');
  });
});
