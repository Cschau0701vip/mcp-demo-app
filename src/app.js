require('dotenv').config();
const express = require('express');
const weatherRoutes = require('./routes/weather');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Weather API Service',
    version: '1.0.0',
    status: 'healthy',
    endpoints: {
      weather: '/weather?city={cityName}',
      health: '/'
    }
  });
});

// Routes
app.use('/', weatherRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found. Available endpoints: GET /, GET /weather?city={cityName}'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🌤️  Weather API server is running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/`);
  console.log(`🌍 Weather endpoint: http://localhost:${PORT}/weather?city=London`);
  
  // Check if API key is configured
  if (!process.env.OPENWEATHER_API_KEY) {
    console.warn('⚠️  WARNING: OPENWEATHER_API_KEY environment variable is not set!');
    console.warn('   Please set your OpenWeatherMap API key in the .env file');
  }
});

module.exports = app;
