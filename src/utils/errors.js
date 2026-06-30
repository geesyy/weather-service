class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

class NotFoundError extends AppError {
  constructor(message = 'City not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

class UpstreamError extends AppError {
  constructor(message, statusCode = 502, code = 'UPSTREAM_ERROR') {
    super(message, statusCode, code);
  }
}

class RateLimitError extends AppError {
  constructor(message = 'OpenWeatherMap rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

module.exports = {
  AppError,
  ValidationError,
  NotFoundError,
  UpstreamError,
  RateLimitError,
};
