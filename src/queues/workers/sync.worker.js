const logger = require('../../utils/logger');
const syncService = require('../../services/sync.service');
const { QUEUE_NAMES, createWorker } = require('..');

const registerWorkers = () => {
  createWorker(QUEUE_NAMES.SYNC_LIVE, async (job) => {
    logger.info({ jobId: job.id }, 'Processing live sync job');
    return syncService.syncLiveMatches();
  }, {
    concurrency: 1,
    lockDuration: 30000,
  });

  createWorker(QUEUE_NAMES.SYNC_STANDINGS, async (job) => {
    logger.info({ jobId: job.id }, 'Processing standings sync job');
    return syncService.syncStandings();
  }, {
    concurrency: 1,
    lockDuration: 60000,
  });

  createWorker(QUEUE_NAMES.SYNC_TEAMS, async (job) => {
    logger.info({ jobId: job.id }, 'Processing teams sync job');
    const syncService = require('../../services/sync.service');
    return syncService.seedTeams();
  }, {
    concurrency: 1,
    lockDuration: 120000,
  });

  logger.info('Sync workers registered');
};

module.exports = { registerWorkers };
