require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  openWeather: {
    apiKey: process.env.OPENWEATHER_API_KEY,
    baseUrl: process.env.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  },
  cache: {
    ttlSeconds: parseInt(process.env.CACHE_TTL_SECONDS, 10) || 600,
  },
  alert: {
    tempThreshold: parseFloat(process.env.ALERT_TEMP_THRESHOLD) || 35,
    webhookUrl: process.env.ALERT_WEBHOOK_URL || '',
  },
};

if (!config.openWeather.apiKey) {
  console.warn('[config] OPENWEATHER_API_KEY is not set — API calls will fail until configured.');
}

module.exports = config;
