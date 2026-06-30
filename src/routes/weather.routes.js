const { Router } = require('express');
const weatherController = require('../controllers/weather.controller');
const { validateCityParam } = require('../middleware/validateCity');

const router = Router();

router.get('/health', weatherController.healthCheck);
router.get('/weather/:city', validateCityParam, weatherController.getCurrentWeather);
router.get('/forecast/:city/summary', validateCityParam, weatherController.getForecastSummary);

module.exports = router;
