const { ValidationError } = require('../utils/errors');

const CITY_PATTERN = /^[\p{L}\s.'-]+(,[\p{L}\s.-]{2,})?$/u;
const MAX_CITY_LENGTH = 100;

function validateCityParam(req, _res, next) {
  const city = req.params.city?.trim();

  if (!city) {
    return next(new ValidationError('City parameter is required'));
  }

  if (city.length > MAX_CITY_LENGTH) {
    return next(new ValidationError(`City name must be at most ${MAX_CITY_LENGTH} characters`));
  }

  if (!CITY_PATTERN.test(city)) {
    return next(
      new ValidationError(
        'Invalid city format. Use letters and optional country code, e.g. "London" or "London,GB"'
      )
    );
  }

  req.params.city = city;
  next();
}

module.exports = { validateCityParam };
