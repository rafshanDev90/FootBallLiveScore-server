const cache = require('./cache');
const playerRepo = require('../repositories/player.repository');

const DEFAULT_TTL = 600;

const list = async (filters = {}, options = {}) => {
  const result = await playerRepo.findAll(filters, options);
  return result;
};

const getById = async (id) => {
  if (!id || !id.match(/^[a-f0-9]{24}$/i)) return null;

  const cacheKey = `player:${id}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const player = await playerRepo.findById(id);
  if (player) await cache.set(cacheKey, player, DEFAULT_TTL);
  return player;
};

const search = async (query, options = {}) => {
  const result = await playerRepo.search(query, options);
  return result;
};

const getByTeam = async (teamId, options = {}) => {
  const result = await playerRepo.findByTeam(teamId, options);
  return result;
};

module.exports = { list, getById, search, getByTeam };
