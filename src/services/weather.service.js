const openWeatherService = require('./openweather.service');
const cacheService = require('./cache.service');
const { transformCurrentWeather, transformForecastSummary } = require('./transformer.service');
const webhookService = require('./webhook.service');

const CACHE_NS = {
  CURRENT: 'current',
  FORECAST: 'forecast',
};

function buildMeta(cached) {
  if (!cached) {
    return { fromCache: false, cachedAt: null, expiresAt: null };
  }
  return {
    fromCache: true,
    cachedAt: cached.cachedAt,
    expiresAt: new Date(cached.expiresAt).toISOString(),
  };
}

async function getCurrentWeather(city) {
  const cached = cacheService.get(CACHE_NS.CURRENT, city);
  if (cached) {
    return { data: cached.data, meta: buildMeta(cached) };
  }

  const raw = await openWeatherService.fetchCurrentWeather(city);
  const data = transformCurrentWeather(raw);
  cacheService.set(CACHE_NS.CURRENT, city, data);

  if (webhookService.shouldAlert(data.temperature.celsius)) {
    const alert = await webhookService.sendTemperatureAlert({
      city: data.city,
      temperature: data.temperature,
      threshold: webhookService.getThreshold(),
      conditions: data.conditions,
    });
    data.alert = { triggered: true, ...alert };
  }

  return { data, meta: buildMeta(null) };
}

async function getForecastSummary(city) {
  const cached = cacheService.get(CACHE_NS.FORECAST, city);
  if (cached) {
    return { data: cached.data, meta: buildMeta(cached) };
  }

  const raw = await openWeatherService.fetchForecast(city);
  const data = transformForecastSummary(raw);
  cacheService.set(CACHE_NS.FORECAST, city, data);

  return { data, meta: buildMeta(null) };
}

module.exports = {
  getCurrentWeather,
  getForecastSummary,
};
