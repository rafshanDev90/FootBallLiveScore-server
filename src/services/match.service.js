const cache = require('./cache');
const matchRepo = require('../repositories/match.repository');

const LIVE_TTL = 15;
const DEFAULT_TTL = 300;

const list = async (filters = {}, options = {}) => {
  const cacheKey = `matches:list:${JSON.stringify(filters)}:${JSON.stringify(options)}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await matchRepo.findAll(filters, options);
  const ttl = filters.status === 'live' ? LIVE_TTL : DEFAULT_TTL;
  await cache.set(cacheKey, result, ttl);
  return result;
};

const getById = async (id) => {
  if (!id || !id.match(/^[a-f0-9]{24}$/i)) return null;

  const cacheKey = `match:${id}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const match = await matchRepo.findById(id);
  if (match) await cache.set(cacheKey, match, DEFAULT_TTL);
  return match;
};

const getLive = async () => {
  const cached = await cache.get('matches:live');
  if (cached) return cached;

  const matches = await matchRepo.findLive();
  await cache.set('matches:live', matches, LIVE_TTL);
  return matches;
};

const getUpcoming = async (limit = 20) => {
  const cacheKey = `matches:upcoming:${limit}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const matches = await matchRepo.findUpcoming(limit);
  await cache.set(cacheKey, matches, DEFAULT_TTL);
  return matches;
};

const getRecent = async (limit = 20) => {
  const cacheKey = `matches:recent:${limit}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const matches = await matchRepo.findRecent(limit);
  await cache.set(cacheKey, matches, DEFAULT_TTL);
  return matches;
};

module.exports = { list, getById, getLive, getUpcoming, getRecent };
