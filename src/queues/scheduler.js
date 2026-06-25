const config = require('../config');
const logger = require('../utils/logger');
const { QUEUE_NAMES, getQueue } = require('.');

let intervals = [];

const startScheduler = () => {
  if (!config.redis.host) {
    logger.warn('Redis not configured — scheduler disabled');
    return;
  }

  logger.info({ intervalMs: config.bullmq.liveSyncIntervalMs }, 'Starting live sync scheduler');

  // Live matches — poll every N seconds
  const liveQueue = getQueue(QUEUE_NAMES.SYNC_LIVE);
  const tick = async () => {
    try {
      await liveQueue.add('sync-live-tick', {}, { removeOnComplete: true, removeOnFail: 50 });
    } catch (err) {
      logger.warn({ err: err.message }, 'Failed to queue live sync');
    }
  };
  tick();
  const liveInterval = setInterval(tick, config.bullmq.liveSyncIntervalMs);
  intervals.push(liveInterval);

  // Standings — cron: every 30 minutes
  try {
    const standingsQueue = getQueue(QUEUE_NAMES.SYNC_STANDINGS);
    standingsQueue.add('sync-standings-cron', {}, {
      repeat: { pattern: config.bullmq.standingsSyncCron },
      removeOnComplete: true,
      removeOnFail: 50,
    }).catch((err) => {
      logger.warn({ err: err.message }, 'Failed to schedule standings sync cron');
    });
  } catch (err) {
    logger.warn({ err: err.message }, 'Failed to create standings sync schedule');
  }

  // Full matches — cron: every 6 hours
  try {
    const matchesQueue = getQueue(QUEUE_NAMES.SYNC_MATCHES);
    matchesQueue.add('sync-matches-cron', {}, {
      repeat: { pattern: config.bullmq.matchSyncCron },
      removeOnComplete: true,
      removeOnFail: 50,
    }).catch((err) => {
      logger.warn({ err: err.message }, 'Failed to schedule matches sync cron');
    });
  } catch (err) {
    logger.warn({ err: err.message }, 'Failed to create matches sync schedule');
  }

  logger.info('Scheduler started');
};

const stopScheduler = () => {
  for (const interval of intervals) {
    clearInterval(interval);
  }
  intervals = [];
  logger.info('Scheduler stopped');
};

module.exports = { startScheduler, stopScheduler };
