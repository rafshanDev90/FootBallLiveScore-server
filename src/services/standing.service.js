const standingRepo = require('../repositories/standing.repository');
const cache = require('./cache');

const CACHE_TTL = 300;

const getByLeague = async (leagueId, season) => {
  const cacheKey = `standings:${leagueId}:${season || ''}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const standing = await standingRepo.findByLeague(leagueId, season);
  if (standing) {
    await cache.set(cacheKey, standing, CACHE_TTL);
  }
  return standing;
};

module.exports = {
  getByLeague,
};
