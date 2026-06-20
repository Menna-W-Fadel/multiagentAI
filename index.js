// index.js - Main server file
import dotenv from 'dotenv';

// Load environment variables FIRST before any other imports
dotenv.config();

import express from 'express';
import cors from 'cors';
import travelRoutes from './routes/travelRoutes.js';
import Logger from './utils/logger.js';

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('ui'));

// Request logging middleware
app.use((req, res, next) => {
  Logger.info('Incoming request', {
    method: req.method,
    path: req.path,
    ip: req.ip
  });
  next();
});

// API Routes
app.use('/api/travel', travelRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'Server running',
    timestamp: new Date().toISOString()
  });
});

// Index route - serve UI
app.get('/', (req, res) => {
  res.sendFile(new URL('ui/index.html', import.meta.url).pathname);
});

// 404 handler
app.use((req, res) => {
  Logger.warn('Route not found', { path: req.path, method: req.method });
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  Logger.error('Server error', {
    message: err.message,
    stack: err.stack,
    path: req.path
  });

  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  Logger.info('🚀 Multi-Agent Travel Assistant Server Started', {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    llmProvider: process.env.LLM_PROVIDER || 'openai'
  });
  Logger.info('📍 Server Running At', {
    url: `http://localhost:${PORT}`
  });
});

export default app;
