const express = require('express');
const config = require('./config');
const requestId = require('./middleware/requestId');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const security = require('./middleware/security');
const logger = require('./utils/logger');
const routes = require('./routes');

const app = express();

app.use(requestId);

app.use(security.helmet);
app.use(security.cors);
app.use(security.globalRateLimiter);
app.use(express.json({ limit: '10kb' }));
app.use(security.sanitizeInput);
app.use(security.hpp);

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

logger.info({ env: config.env, port: config.port }, 'App initialized');

module.exports = app;
