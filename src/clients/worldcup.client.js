const config = require('../config');
const logger = require('../utils/logger');

const axios = require('axios');

const client = axios.create({
  baseURL: config.worldcup.baseUrl,
  timeout: 10000,
  headers: { Accept: 'application/json' },
});

const getTeams = async () => {
  const { data } = await client.get('/get/teams');
  return data;
};

const getGames = async () => {
  const { data } = await client.get('/get/games');
  return data;
};

const getGroups = async () => {
  const { data } = await client.get('/get/groups');
  return data;
};

module.exports = { getTeams, getGames, getGroups };
