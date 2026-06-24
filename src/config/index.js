const dotenv = require('dotenv');

dotenv.config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3001,

  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/football-live-score',
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  },

  apiFootball: {
    baseUrl: process.env.API_FOOTBALL_BASE_URL || 'https://api-football-v1.p.rapidapi.com/v3',
    key: process.env.API_FOOTBALL_KEY,
    host: process.env.API_FOOTBALL_HOST || 'api-football-v1.p.rapidapi.com',
  },

  bullmq: {
    liveSyncIntervalMs: parseInt(process.env.LIVE_SYNC_INTERVAL_MS, 10) || 20000,
    matchSyncCron: process.env.MATCH_SYNC_CRON || '0 */6 * * *',
    standingsSyncCron: process.env.STANDINGS_SYNC_CRON || '*/30 * * * *',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

module.exports = config;
