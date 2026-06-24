const cache = require('./cache');
const leagueRepo = require('../repositories/league.repository');

const CACHE_KEY = 'leagues:list';

const list = async (options = {}) => {
  const cached = await cache.get(CACHE_KEY);
  if (cached) return cached;

  const result = await leagueRepo.findAll({}, options);
  await cache.set(CACHE_KEY, result, 3600);
  return result;
};

const getById = async (id) => {
  if (!id || !id.match(/^[a-f0-9]{24}$/i)) return null;

  const cacheKey = `league:${id}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const league = await leagueRepo.findById(id);
  if (league) await cache.set(cacheKey, league, 3600);
  return league;
};

module.exports = { list, getById };
