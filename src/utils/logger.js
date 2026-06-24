const pino = require('pino');
const config = require('../config');

const logger = pino({
  level: config.logging.level,
  transport: config.env === 'development'
    ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'HH:MM:ss' } }
    : undefined,
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', 'apiKey'],
    censor: '[REDACTED]',
  },
});

module.exports = logger;
