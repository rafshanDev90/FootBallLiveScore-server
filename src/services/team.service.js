const teamRepo = require('../repositories/team.repository');
const cache = require('./cache');

const CACHE_TTL = 3600;

const list = async (filter = {}, options = {}) => {
  const cacheKey = `teams:${JSON.stringify(filter)}:p${options.page || 1}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await teamRepo.findAll(filter, options);
  await cache.set(cacheKey, result, CACHE_TTL);
  return result;
};

const getById = async (id) => {
  const cacheKey = `team:${id}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const team = await teamRepo.findById(id);
  if (team) {
    await cache.set(cacheKey, team, CACHE_TTL);
  }
  return team;
};

const search = async (query, options = {}) => {
  const cacheKey = `teams:search:${query}:p${options.page || 1}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await teamRepo.search(query, options);
  await cache.set(cacheKey, result, 300);
  return result;
};

module.exports = {
  list,
  getById,
  search,
};
