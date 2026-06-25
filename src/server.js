const http = require('http');
const mongoose = require('mongoose');
const config = require('./config');
const app = require('./app');
const logger = require('./utils/logger');
const cache = require('./services/cache');
const { closeAll: closeQueues } = require('./queues');
const { registerWorkers } = require('./queues/workers/sync.worker');
const { startScheduler, stopScheduler } = require('./queues/scheduler');
const syncService = require('./services/sync.service');
const { setupSocketIO, closeIO } = require('./real-time');

const server = http.createServer(app);

let mongooseConnected = false;

const start = async () => {
  try {
    await mongoose.connect(config.mongodb.uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    mongooseConnected = true;
    logger.info('MongoDB connected');
  } catch (err) {
    logger.warn({ err: err.message }, 'MongoDB connection failed — running without database');
  }

  registerWorkers();

  if (config.redis.host) {
    startScheduler();
  }

  if (mongooseConnected && process.env.SEED_ON_START === 'true') {
    logger.info('Starting data seed on startup...');
    syncService.seedAll().catch((err) => {
      logger.warn({ err: err.message }, 'Seed on startup failed — server continues');
    });
  }

  server.listen(config.port, () => {
    setupSocketIO(server);
    logger.info({ port: config.port }, 'Server listening');
  });
};

const shutdown = async (signal) => {
  logger.info({ signal }, 'Shutdown signal received');

  server.close(async () => {
    logger.info('HTTP server closed');

    stopScheduler();
    await closeQueues();
    await closeIO();
    await cache.close();

    if (mongooseConnected) {
      try {
        await mongoose.disconnect();
        logger.info('MongoDB disconnected');
      } catch {
        logger.warn('Error disconnecting MongoDB');
      }
    }

    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 5000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'Unhandled Rejection');
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught Exception');
  process.exit(1);
});

start();

module.exports = server;
