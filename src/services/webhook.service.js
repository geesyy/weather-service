const config = require('../config');

async function sendTemperatureAlert({ city, temperature, threshold, conditions }) {
  const webhookUrl = config.alert.webhookUrl;
  if (!webhookUrl) return { sent: false, reason: 'webhook_not_configured' };

  const payload = {
    event: 'temperature_threshold_exceeded',
    timestamp: new Date().toISOString(),
    city,
    temperature: {
      celsius: temperature.celsius,
      feelsLikeCelsius: temperature.feelsLikeCelsius,
      feelsLikeCategory: temperature.feelsLikeCategory,
    },
    threshold: { celsius: threshold },
    conditions,
    message: `Temperature alert: ${city} is at ${temperature.celsius}°C (threshold: ${threshold}°C)`,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`[webhook] delivery failed: HTTP ${response.status}`);
      return { sent: false, reason: `http_${response.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error(`[webhook] delivery error: ${err.message}`);
    return { sent: false, reason: err.message };
  }
}

function shouldAlert(temperatureCelsius) {
  return temperatureCelsius >= config.alert.tempThreshold;
}

module.exports = {
  sendTemperatureAlert,
  shouldAlert,
  getThreshold: () => config.alert.tempThreshold,
};
