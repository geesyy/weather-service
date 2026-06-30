const weatherService = require('../services/weather.service');
const cacheService = require('../services/cache.service');
const webhookService = require('../services/webhook.service');
const config = require('../config');

async function getCurrentWeather(req, res, next) {
  try {
    const { city } = req.params;
    const result = await weatherService.getCurrentWeather(city);
    res.json({
      ...result.data,
      _meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
}

async function getForecastSummary(req, res, next) {
  try {
    const { city } = req.params;
    const result = await weatherService.getForecastSummary(city);
    res.json({
      ...result.data,
      _meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
}

function healthCheck(_req, res) {
  res.json({
    status: 'ok',
    service: 'weather-service',
    cache: cacheService.getStats(),
    alertThresholdCelsius: webhookService.getThreshold(),
    webhookConfigured: Boolean(config.alert.webhookUrl),
  });
}

module.exports = {
  getCurrentWeather,
  getForecastSummary,
  healthCheck,
};
