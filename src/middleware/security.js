const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const sanitize = require('mongo-sanitize');
const hpp = require('hpp');
const config = require('../config');

const corsMiddleware = cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
  credentials: true,
});

const globalRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMIT', message: 'Too many requests, please try again later' },
  },
});

const sanitizeInput = (req, _res, next) => {
  if (req.body) req.body = sanitize(req.body);
  if (req.query) req.query = sanitize(req.query);
  if (req.params) req.params = sanitize(req.params);
  next();
};

const hppMiddleware = hpp({
  whitelist: ['page', 'limit', 'date', 'status', 'league', 'team', 'search'],
});

module.exports = {
  helmet: helmet(),
  cors: corsMiddleware,
  globalRateLimiter,
  sanitizeInput,
  hpp: hppMiddleware,
};
