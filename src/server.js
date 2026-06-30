const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, () => {
  console.log(`[weather-service] listening on http://localhost:${config.port}`);
  console.log(`[weather-service] cache TTL: ${config.cache.ttlSeconds}s`);
});

process.on('SIGTERM', () => {
  console.log('[weather-service] shutting down...');
  server.close(() => process.exit(0));
});
