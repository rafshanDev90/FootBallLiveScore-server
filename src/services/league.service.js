const leagueRepo = require('../repositories/league.repository');
const cache = require('./cache');

const CACHE_TTL = 3600;

const list = async (options = {}) => {
  const cacheKey = 'leagues';

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const result = await leagueRepo.findAll({}, options);
  await cache.set(cacheKey, result, CACHE_TTL);
  return result;
};

const getById = async (id) => {
  const cacheKey = `league:${id}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const league = await leagueRepo.findById(id);
  if (league) {
    await cache.set(cacheKey, league, CACHE_TTL);
  }
  return league;
};

module.exports = {
  list,
  getById,
};
