const config = require('../config');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.isOperational ? err.message : 'Internal server error';

  if (statusCode === 500) {
    logger.error({ err, requestId: req.id }, 'Unhandled error');
  } else {
    logger.warn({ err, requestId: req.id }, 'Operational error');
  }

  const body = {
    success: false,
    error: { code, message },
    ...(config.env === 'development' && { stack: err.stack }),
  };

  if (req.id) body.requestId = req.id;

  res.status(statusCode).json(body);
};

module.exports = errorHandler;
