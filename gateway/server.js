const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'gateway',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the CTSE Lab 07 Gateway Service',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api',
      services: '/api/services'
    }
  });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.status(200).json({
    api: 'CTSE Microservices Gateway',
    version: '1.0.0',
    description: 'Central gateway for routing requests to microservices'
  });
});

// Services discovery endpoint
app.get('/api/services', (req, res) => {
  res.status(200).json({
    services: [
      {
        name: 'gateway',
        status: 'running',
        port: PORT,
        description: 'API Gateway - Routes incoming HTTP requests'
      },
      {
        name: 'frontend',
        status: 'running',
        type: 'static',
        description: 'React/HTML frontend served via Azure Static Web Apps'
      }
    ]
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
    availableEndpoints: ['/', '/health', '/api', '/api/services']
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Gateway service is running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
});
