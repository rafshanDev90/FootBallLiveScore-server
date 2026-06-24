const cache = require('./cache');
const standingRepo = require('../repositories/standing.repository');

const CACHE_KEY = 'standings:worldcup2026';

const getByLeague = async (leagueId, season) => {
  const cacheKey = `${CACHE_KEY}:${leagueId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const standing = await standingRepo.findByLeague(leagueId, season);
  if (standing) await cache.set(cacheKey, standing, 300);
  return standing;
};

module.exports = { getByLeague };
