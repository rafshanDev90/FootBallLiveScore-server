const cache = require('./cache');
const teamRepo = require('../repositories/team.repository');

const DEFAULT_TTL = 600;

const list = async (filters = {}, options = {}) => {
  const cacheKey = `teams:list:${JSON.stringify(filters)}:${JSON.stringify(options)}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await teamRepo.findAll(filters, options);
  await cache.set(cacheKey, result, DEFAULT_TTL);
  return result;
};

const getById = async (id) => {
  if (!id || !id.match(/^[a-f0-9]{24}$/i)) return null;

  const cacheKey = `team:${id}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const team = await teamRepo.findById(id);
  if (team) await cache.set(cacheKey, team, DEFAULT_TTL);
  return team;
};

const search = async (query, options = {}) => {
  const result = await teamRepo.search(query, options);
  return result;
};

module.exports = { list, getById, search };
