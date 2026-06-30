// server.js
// VibeSpace Backend - Main Entry Point
// =====================================

require('dotenv').config(); // .env file sabse pehle load karo

const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== DATABASE CONNECT ====================
connectDB();

// ==================== MIDDLEWARES ====================

// CORS - Frontend se requests allow karo
app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://localhost:5500',  // VS Code Live Server
      'http://127.0.0.1:5500', // Alt Live Server URL
      'http://localhost:5173',  // Vite dev server
      process.env.FRONTEND_URL,
    ].filter(Boolean), // undefined values remove karo
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Request body parse karo
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================== ROUTES ====================
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts'));

// Health check route - server chal raha hai ya nahi check karo
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'VibeSpace API chal raha hai! 🚀' });
});

// ==================== 404 HANDLER ====================
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} nahi mili.` });
});

// ==================== GLOBAL ERROR HANDLER ====================
app.use((err, req, res, next) => {
  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File bohot badi hai. Size limit exceed.' });
  }
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Kuch gadbad ho gayi. Baad me try karo.',
  });
});

// ==================== SERVER START ====================
app.listen(PORT, () => {
  console.log(`\n🚀 VibeSpace Server chal raha hai: http://localhost:${PORT}`);
  console.log(`📡 Health Check: http://localhost:${PORT}/api/health\n`);
});
