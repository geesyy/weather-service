function getFeelsLikeCategory(tempCelsius) {
  if (tempCelsius < 0) return 'freezing';
  if (tempCelsius < 10) return 'cold';
  if (tempCelsius < 18) return 'cool';
  if (tempCelsius < 25) return 'mild';
  if (tempCelsius < 32) return 'warm';
  return 'hot';
}

function getPrecipitationRisk(pop, rainMm = 0, snowMm = 0) {
  const probability = pop ?? 0;
  const volume = (rainMm || 0) + (snowMm || 0);

  if (probability >= 0.7 || volume >= 5) return 'high';
  if (probability >= 0.4 || volume >= 1) return 'moderate';
  if (probability >= 0.15 || volume > 0) return 'low';
  return 'none';
}

function normalizeWindSpeed(ms) {
  return {
    metersPerSecond: Math.round(ms * 10) / 10,
    kilometersPerHour: Math.round(ms * 3.6 * 10) / 10,
  };
}

function transformCurrentWeather(raw) {
  const temp = raw.main.temp;
  const feelsLike = raw.main.feels_like;
  const rain1h = raw.rain?.['1h'] ?? 0;
  const snow1h = raw.snow?.['1h'] ?? 0;
  const pop = raw.clouds?.all ? raw.clouds.all / 100 : 0;

  return {
    city: raw.name,
    country: raw.sys?.country ?? null,
    coordinates: { lat: raw.coord.lat, lon: raw.coord.lon },
    observedAt: new Date(raw.dt * 1000).toISOString(),
    conditions: {
      main: raw.weather[0]?.main ?? 'Unknown',
      description: raw.weather[0]?.description ?? '',
      icon: raw.weather[0]?.icon ?? null,
    },
    temperature: {
      celsius: temp,
      fahrenheit: Math.round(((temp * 9) / 5 + 32) * 10) / 10,
      feelsLikeCelsius: feelsLike,
      feelsLikeCategory: getFeelsLikeCategory(feelsLike),
    },
    humidity: raw.main.humidity,
    pressure: { hPa: raw.main.pressure },
    wind: normalizeWindSpeed(raw.wind?.speed ?? 0),
    visibility: raw.visibility ? { meters: raw.visibility } : null,
    precipitation: {
      risk: getPrecipitationRisk(pop, rain1h, snow1h),
      rainMmLastHour: rain1h,
      snowMmLastHour: snow1h,
    },
    daylight: {
      sunrise: raw.sys?.sunrise ? new Date(raw.sys.sunrise * 1000).toISOString() : null,
      sunset: raw.sys?.sunset ? new Date(raw.sys.sunset * 1000).toISOString() : null,
    },
    source: 'openweathermap',
  };
}

function transformForecastSummary(raw) {
  const dailyMap = new Map();

  for (const item of raw.list) {
    const date = item.dt_txt.split(' ')[0];
    if (!dailyMap.has(date)) {
      dailyMap.set(date, []);
    }
    dailyMap.get(date).push(item);
  }

  const days = Array.from(dailyMap.entries())
    .slice(0, 5)
    .map(([date, entries]) => {
      const temps = entries.map((e) => e.main.temp);
      const feelsLikeTemps = entries.map((e) => e.main.feels_like);
      const pops = entries.map((e) => e.pop ?? 0);
      const rainTotal = entries.reduce((sum, e) => sum + (e.rain?.['3h'] ?? 0), 0);
      const snowTotal = entries.reduce((sum, e) => sum + (e.snow?.['3h'] ?? 0), 0);
      const maxPop = Math.max(...pops);
      const midday = entries.find((e) => e.dt_txt.includes('12:00:00')) ?? entries[Math.floor(entries.length / 2)];

      return {
        date,
        temperature: {
          minCelsius: Math.min(...temps),
          maxCelsius: Math.max(...temps),
          avgCelsius: Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10,
          feelsLikeCategory: getFeelsLikeCategory(
            feelsLikeTemps.reduce((a, b) => a + b, 0) / feelsLikeTemps.length
          ),
        },
        conditions: {
          main: midday.weather[0]?.main ?? 'Unknown',
          description: midday.weather[0]?.description ?? '',
        },
        precipitation: {
          risk: getPrecipitationRisk(maxPop, rainTotal, snowTotal),
          probabilityMax: Math.round(maxPop * 100),
          rainMm: Math.round(rainTotal * 10) / 10,
          snowMm: Math.round(snowTotal * 10) / 10,
        },
        humidity: {
          min: Math.min(...entries.map((e) => e.main.humidity)),
          max: Math.max(...entries.map((e) => e.main.humidity)),
        },
        forecastSlots: entries.length,
      };
    });

  return {
    city: raw.city.name,
    country: raw.city.country,
    coordinates: { lat: raw.city.coord.lat, lon: raw.city.coord.lon },
    generatedAt: new Date().toISOString(),
    days,
    source: 'openweathermap',
  };
}

module.exports = {
  transformCurrentWeather,
  transformForecastSummary,
  getFeelsLikeCategory,
  getPrecipitationRisk,
};
