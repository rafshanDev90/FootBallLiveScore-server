const config = require('../config');
const logger = require('../utils/logger');

let redis = null;

const getClient = async () => {
  if (redis) return redis;

  const Redis = require('ioredis');
  redis = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    maxRetriesPerRequest: null,
    lazyConnect: true,
    retryStrategy(times) {
      if (times > 5) {
        logger.error('Redis max retries reached — running without cache');
        return null;
      }
      return Math.min(times * 200, 2000);
    },
  });

  redis.on('error', (err) => {
    logger.warn({ err }, 'Redis connection error — cache bypassed');
  });

  redis.on('ready', () => {
    logger.info('Redis connected');
  });

  try {
    await redis.connect();
  } catch (err) {
    logger.warn({ err }, 'Failed to connect to Redis — running without cache');
    redis = null;
  }

  return redis;
};

const get = async (key) => {
  const client = await getClient();
  if (!client) return null;
  try {
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (err) {
    logger.warn({ err, key }, 'Cache get failed — bypassing');
    return null;
  }
};

const set = async (key, value, ttlSeconds = 300) => {
  const client = await getClient();
  if (!client) return;
  try {
    await client.setex(key, ttlSeconds, JSON.stringify(value));
  } catch (err) {
    logger.warn({ err, key }, 'Cache set failed');
  }
};

const del = async (key) => {
  const client = await getClient();
  if (!client) return;
  try {
    await client.del(key);
  } catch (err) {
    logger.warn({ err, key }, 'Cache del failed');
  }
};

const close = async () => {
  if (redis) {
    try {
      await redis.quit();
    } catch (err) {
      logger.warn({ err }, 'Error closing Redis');
    }
    redis = null;
  }
};

module.exports = { getClient, get, set, del, close };
