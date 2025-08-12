const axios = require('axios');

/**
 * Weather Service for interacting with OpenWeatherMap API
 * 
 * Sample API Response from OpenWeatherMap:
 * {
 *   "coord": { "lon": -0.13, "lat": 51.51 },
 *   "weather": [{ "id": 300, "main": "Drizzle", "description": "light intensity drizzle", "icon": "09d" }],
 *   "base": "stations",
 *   "main": { "temp": 280.32, "pressure": 1012, "humidity": 81, "temp_min": 279.15, "temp_max": 281.15 },
 *   "visibility": 10000,
 *   "wind": { "speed": 4.1, "deg": 80 },
 *   "clouds": { "all": 90 },
 *   "dt": 1485789600,
 *   "sys": { "type": 1, "id": 5091, "message": 0.0103, "country": "GB", "sunrise": 1485762037, "sunset": 1485794875 },
 *   "id": 2643743,
 *   "name": "London",
 *   "cod": 200
 * }
 */

class WeatherService {
  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY;
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
    
    if (!this.apiKey) {
      throw new Error('OPENWEATHER_API_KEY environment variable is required');
    }
  }

  /**
   * Fetch current weather data for a specific city
   * @param {string} city - The city name to get weather for
   * @returns {Promise<Object>} Formatted weather data
   * @throws {Error} When API call fails or city is not found
   */
  async getCurrentWeather(city) {
    try {
      const url = `${this.baseUrl}/weather`;
      const params = {
        q: city,
        appid: this.apiKey,
        units: 'metric' // Use metric units for temperature in Celsius
      };

      const response = await axios.get(url, { params });
      
      // Format the response to match our API specification
      return this.formatWeatherData(response.data);
    } catch (error) {
      if (error.response) {
        // API responded with an error status
        const { status, data } = error.response;
        
        if (status === 404) {
          throw new Error(`City '${city}' not found. Please check the city name and try again.`);
        } else if (status === 401) {
          throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
        } else if (status === 429) {
          throw new Error('API rate limit exceeded. Please try again later.');
        } else {
          throw new Error(`OpenWeatherMap API error: ${data.message || 'Unknown error'}`);
        }
      } else if (error.request) {
        // Network error
        throw new Error('Unable to connect to weather service. Please check your internet connection.');
      } else {
        // Other error
        throw new Error(`Weather service error: ${error.message}`);
      }
    }
  }

  /**
   * Format raw OpenWeatherMap data to our API specification
   * @param {Object} data - Raw data from OpenWeatherMap API
   * @returns {Object} Formatted weather data
   */
  formatWeatherData(data) {
    return {
      city: data.name,
      temperature: Math.round(data.main.temp), // Round to nearest integer
      weather_condition: data.weather[0].description,
      humidity: data.main.humidity
    };
  }
}

module.exports = WeatherService;
