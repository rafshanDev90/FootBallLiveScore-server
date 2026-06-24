const { Queue, Worker, QueueScheduler } = require('bullmq');
const config = require('../config');
const logger = require('../utils/logger');

const connection = {
  host: config.redis.host,
  port: config.redis.port,
  maxRetriesPerRequest: null,
};

const queues = {};

const QUEUE_NAMES = {
  SYNC_MATCHES: 'sync-matches',
  SYNC_LIVE: 'sync-live',
  SYNC_STANDINGS: 'sync-standings',
  SYNC_TEAMS: 'sync-teams',
  CLEANUP: 'cleanup',
};

const createQueue = (name) => {
  const queue = new Queue(name, { connection });
  queues[name] = queue;
  logger.info({ queue: name }, 'Queue created');
  return queue;
};

const getQueue = (name) => {
  if (!queues[name]) {
    return createQueue(name);
  }
  return queues[name];
};

const createWorker = (name, processor, opts = {}) => {
  const worker = new Worker(name, processor, {
    connection,
    concurrency: opts.concurrency || 5,
    lockDuration: opts.lockDuration || 30000,
    ...opts,
  });

  worker.on('completed', (job) => {
    logger.info({ queue: name, jobId: job.id }, 'Job completed');
  });

  worker.on('failed', (job, err) => {
    logger.error({ queue: name, jobId: job?.id, err }, 'Job failed');
  });

  worker.on('error', (err) => {
    logger.error({ queue: name, err }, 'Worker error — continuing');
  });

  return worker;
};

const closeAll = async () => {
  for (const [name, queue] of Object.entries(queues)) {
    try {
      await queue.close();
      logger.info({ queue: name }, 'Queue closed');
    } catch (err) {
      logger.warn({ queue: name, err }, 'Error closing queue');
    }
  }
};

module.exports = {
  QUEUE_NAMES,
  createQueue,
  getQueue,
  createWorker,
  closeAll,
};
