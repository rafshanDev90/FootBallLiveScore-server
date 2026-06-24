const playerRepo = require('../repositories/player.repository');
const cache = require('./cache');

const CACHE_TTL = 3600;

const list = async (filter = {}, options = {}) => {
  const cacheKey = `players:${JSON.stringify(filter)}:p${options.page || 1}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await playerRepo.findAll(filter, options);
  await cache.set(cacheKey, result, CACHE_TTL);
  return result;
};

const getById = async (id) => {
  const cacheKey = `player:${id}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const player = await playerRepo.findById(id);
  if (player) {
    await cache.set(cacheKey, player, CACHE_TTL);
  }
  return player;
};

const search = async (query, options = {}) => {
  const cacheKey = `players:search:${query}:p${options.page || 1}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await playerRepo.search(query, options);
  await cache.set(cacheKey, result, 300);
  return result;
};

const getByTeam = async (teamId, options = {}) => {
  const cacheKey = `players:team:${teamId}:p${options.page || 1}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await playerRepo.findByTeam(teamId, options);
  await cache.set(cacheKey, result, CACHE_TTL);
  return result;
};

module.exports = {
  list,
  getById,
  search,
  getByTeam,
};
