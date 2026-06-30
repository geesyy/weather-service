const express = require('express');
const weatherRoutes = require('./routes/weather.routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    service: 'weather-service',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      currentWeather: 'GET /api/weather/:city',
      forecastSummary: 'GET /api/forecast/:city/summary',
    },
  });
});

app.use('/api', weatherRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
