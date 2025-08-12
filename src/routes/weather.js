const express = require('express');
const WeatherService = require('../services/weatherService');

const router = express.Router();

/**
 * Weather API Route
 * 
 * Sample Request:
 * GET /weather?city=London
 * 
 * Sample Response:
 * {
 *   "success": true,
 *   "data": {
 *     "city": "London",
 *     "temperature": 15,
 *     "weather_condition": "light rain",
 *     "humidity": 81
 *   }
 * }
 * 
 * Error Response:
 * {
 *   "success": false,
 *   "error": "City 'InvalidCity' not found. Please check the city name and try again."
 * }
 */

/**
 * GET /weather
 * Fetch current weather data for a specified city
 * 
 * Query Parameters:
 * - city (required): The name of the city to get weather for
 * 
 * Returns:
 * - 200: Success response with weather data
 * - 400: Bad request (missing city parameter)
 * - 404: City not found
 * - 500: Internal server error
 */
router.get('/weather', async (req, res) => {
  try {
    const { city } = req.query;

    // Validate required parameters
    if (!city) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameter: city. Please provide a city name in the query parameter.'
      });
    }

    // Validate city parameter is not empty
    if (typeof city !== 'string' || city.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid city parameter. City name must be a non-empty string.'
      });
    }

    // Initialize weather service and fetch data
    const weatherService = new WeatherService();
    const weatherData = await weatherService.getCurrentWeather(city.trim());

    // Return successful response
    res.status(200).json({
      success: true,
      data: weatherData
    });

  } catch (error) {
    console.error('Weather API Error:', error.message);

    // Handle specific error types
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }

    if (error.message.includes('API key')) {
      return res.status(401).json({
        success: false,
        error: 'Weather service configuration error. Please contact administrator.'
      });
    }

    if (error.message.includes('rate limit')) {
      return res.status(429).json({
        success: false,
        error: error.message
      });
    }

    // Generic server error
    res.status(500).json({
      success: false,
      error: 'Internal server error. Please try again later.'
    });
  }
});

module.exports = router;
