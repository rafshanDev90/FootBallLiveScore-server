const config = require('../config');
const logger = require('../utils/logger');
const cache = require('../services/cache');
const { ExternalApiError } = require('../errors');

const BASE_URL = config.worldcup.baseUrl;

let httpClient = null;

const getHttpClient = () => {
  if (httpClient) return httpClient;
  httpClient = require('axios').create({
    baseURL: BASE_URL,
    timeout: 8000,
    headers: {},
  });
  return httpClient;
};

const fetchWithFallback = async (endpoint) => {
  const client = getHttpClient();

  try {
    const response = await client.get(endpoint);
    const data = response.data;

    const rawCacheKey = `raw:${endpoint}`;
    await cache.set(rawCacheKey, data, 3600).catch(() => {});

    return data;
  } catch (err) {
    logger.warn({ endpoint, err: err.message }, 'worldcup26.ir fetch failed');

    const cached = await cache.get(`raw:${endpoint}`);
    if (cached) {
      logger.info({ endpoint }, 'Serving stale raw cache for worldcup26.ir');
      return cached;
    }

    throw new ExternalApiError(`World Cup data unavailable: ${endpoint}`);
  }
};

const getTeams = async () => {
  const data = await fetchWithFallback('/get/teams');
  return data.teams || [];
};

const getGames = async () => {
  const data = await fetchWithFallback('/get/games');
  return data.games || [];
};

const getGroups = async () => {
  const data = await fetchWithFallback('/get/groups');
  return data.groups || [];
};

module.exports = {
  getTeams,
  getGames,
  getGroups,
};
