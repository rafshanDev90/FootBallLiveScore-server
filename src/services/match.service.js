const matchRepo = require('../repositories/match.repository');
const cache = require('./cache');

const CACHE_TTL_LIVE = 15;
const CACHE_TTL_DEFAULT = 300;

const buildCacheKey = (filters, options) => {
  const parts = ['matches'];
  if (filters.status) parts.push(filters.status);
  if (filters.date) parts.push(filters.date);
  if (filters.leagueId) parts.push(`league:${filters.leagueId}`);
  if (options.page) parts.push(`p:${options.page}`);
  if (options.limit) parts.push(`l:${options.limit}`);
  return parts.join(':');
};

const list = async (filters = {}, options = {}) => {
  const cacheKey = buildCacheKey(filters, options);
  const ttl = filters.status === 'live' ? CACHE_TTL_LIVE : CACHE_TTL_DEFAULT;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await matchRepo.findAll(filters, options);
  await cache.set(cacheKey, result, ttl);
  return result;
};

const getById = async (id) => {
  const cacheKey = `match:${id}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const match = await matchRepo.findById(id);
  if (match) {
    const ttl = match.status === 'live' ? CACHE_TTL_LIVE : CACHE_TTL_DEFAULT;
    await cache.set(cacheKey, match, ttl);
  }

  return match;
};

const getLive = async () => {
  const cacheKey = 'matches:live';

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const matches = await matchRepo.findLive();
  await cache.set(cacheKey, matches, CACHE_TTL_LIVE);
  return matches;
};

const getUpcoming = async (limit = 20) => {
  const cacheKey = `matches:upcoming:${limit}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const matches = await matchRepo.findUpcoming(limit);
  await cache.set(cacheKey, matches, CACHE_TTL_DEFAULT);
  return matches;
};

const getRecent = async (limit = 20) => {
  const cacheKey = `matches:recent:${limit}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const matches = await matchRepo.findRecent(limit);
  await cache.set(cacheKey, matches, CACHE_TTL_DEFAULT);
  return matches;
};

module.exports = {
  list,
  getById,
  getLive,
  getUpcoming,
  getRecent,
};
