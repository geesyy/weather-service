# Weather Service — CHALLENGE 01

Lightweight internal service that integrates with the [OpenWeatherMap API](https://openweathermap.org/api), transforms the raw data, and exposes REST endpoints for downstream consumption.

## Requirements covered

| Requirement | Implementation |
|-------------|-----------------|
| Current weather by city | `GET /api/weather/:city` |
| 5-day summary | `GET /api/forecast/:city/summary` |
| Data transformation | Normalized units, `feelsLikeCategory`, `precipitation.risk` |
| Cache with configurable TTL | In-memory (`CACHE_TTL_SECONDS`, default 600s) |
| Error handling | Input validation, upstream errors, rate limit (429), city not found |
| **Bonus** — Alert webhook | Fires when temperature ≥ `ALERT_TEMP_THRESHOLD` |
| **Bonus** — Docker | `Dockerfile` + `docker-compose.yml` |

## Quick setup

### 1. Get an API key

Create a free account at [openweathermap.org](https://openweathermap.org/api) and generate an API key.

### 2. Configure environment

```bash
cd weather-service
cp .env.example .env
# Edit .env and set OPENWEATHER_API_KEY
```

### 3. Run locally

```bash
npm install
npm run dev
```

The service runs at `http://localhost:3000`.

### 4. Run with Docker

```bash
docker compose up --build
```

## Endpoints

### Health check

```
GET /api/health
```

### Current weather

```
GET /api/weather/London
GET /api/weather/São Paulo,BR
```

**Example response:**

```json
{
  "city": "London",
  "country": "GB",
  "temperature": {
    "celsius": 18.5,
    "fahrenheit": 65.3,
    "feelsLikeCelsius": 17.2,
    "feelsLikeCategory": "cool"
  },
  "precipitation": {
    "risk": "low",
    "rainMmLastHour": 0,
    "snowMmLastHour": 0
  },
  "_meta": {
    "fromCache": false,
    "cachedAt": null,
    "expiresAt": null
  }
}
```

### 5-day summary

```
GET /api/forecast/London/summary
```

Aggregates the API's 3-hour slots into daily summaries with min/max/average, precipitation risk, and thermal category.

## Derived fields

| Field | Values | Logic |
|-------|--------|-------|
| `feelsLikeCategory` | freezing, cold, cool, mild, warm, hot | Based on `feels_like` (°C) |
| `precipitation.risk` | none, low, moderate, high | Combines probability (`pop`) and rain/snow volume |

## Cache

- In-memory implementation with TTL configurable via `CACHE_TTL_SECONDS`.
- Responses include `_meta.fromCache`, `cachedAt`, and `expiresAt`.
- A second call for the same city within the TTL returns cached data without hitting the external API.

**Demonstrating the cache:**

```bash
curl http://localhost:3000/api/weather/London
# _meta.fromCache: false

curl http://localhost:3000/api/weather/London
# _meta.fromCache: true
```

## Error handling

| Scenario | HTTP | Code |
|----------|------|------|
| Invalid/empty city | 400 | `VALIDATION_ERROR` |
| City not found | 404 | `NOT_FOUND` |
| OpenWeather rate limit | 429 | `RATE_LIMIT_EXCEEDED` |
| Upstream failure | 502 | `UPSTREAM_ERROR` |
| Missing API key | 503 | `SERVICE_UNAVAILABLE` |

## Alert webhook (bonus)

Configure in `.env`:

```env
ALERT_TEMP_THRESHOLD=35
ALERT_WEBHOOK_URL=https://webhook.site/your-unique-id
```

When the current temperature exceeds the threshold, the service sends a JSON POST to the configured URL. Use [webhook.site](https://webhook.site) to test it.

## Project structure

```
weather-service/
├── src/
│   ├── config/           # Environment variables
│   ├── controllers/      # HTTP handlers
│   ├── middleware/       # Validation and error handler
│   ├── routes/           # Route definitions
│   ├── services/
│   │   ├── openweather.service.js   # External API client
│   │   ├── cache.service.js         # In-memory cache
│   │   ├── transformer.service.js   # Transformation logic
│   │   ├── webhook.service.js       # Temperature alerts
│   │   └── weather.service.js       # Orchestration
│   ├── utils/errors.js   # Typed errors
│   ├── app.js
│   └── server.js
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Tradeoffs

1. **In-memory cache vs. Redis** — In-memory is sufficient for dev and a single instance. Redis would be needed with multiple replicas; `docker-compose` already documents how to add it.

2. **Express vs. Fastify** — Express for simplicity and familiarity; Fastify would bring marginal performance gains at this volume.

3. **Forecast aggregation** — The free API returns 3-hour slots (not daily). We aggregate by local date to produce a 5-day summary that's useful for downstream consumers.

4. **Fire-and-forget webhook** — The alert doesn't block the response; delivery failures are logged but not propagated to the client.

5. **Native `fetch`** — Node 18+ removes the need for `axios`/`node-fetch`, reducing dependencies.
