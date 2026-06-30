const config = require('../config');
const { NotFoundError, UpstreamError, RateLimitError } = require('../utils/errors');

class OpenWeatherService {
  constructor({ apiKey, baseUrl }) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async _fetch(path, params) {
    if (!this.apiKey) {
      throw new UpstreamError('OpenWeatherMap API key is not configured', 503, 'SERVICE_UNAVAILABLE');
    }

    const url = new URL(`${this.baseUrl}${path}`);
    Object.entries({ ...params, appid: this.apiKey, units: 'metric' }).forEach(([k, v]) => {
      url.searchParams.set(k, v);
    });

    let response;
    try {
      response = await fetch(url.toString());
    } catch (err) {
      throw new UpstreamError(`Failed to reach OpenWeatherMap: ${err.message}`, 502, 'UPSTREAM_UNAVAILABLE');
    }

    if (response.status === 404) {
      throw new NotFoundError('City not found. Check spelling or try "City,CountryCode".');
    }

    if (response.status === 429) {
      throw new RateLimitError();
    }

    if (!response.ok) {
      let detail = response.statusText;
      try {
        const body = await response.json();
        detail = body.message || detail;
      } catch {
        // ignore parse errors
      }
      throw new UpstreamError(`OpenWeatherMap error: ${detail}`, 502);
    }

    return response.json();
  }

  fetchCurrentWeather(city) {
    return this._fetch('/weather', { q: city });
  }

  fetchForecast(city) {
    return this._fetch('/forecast', { q: city });
  }
}

module.exports = new OpenWeatherService(config.openWeather);
