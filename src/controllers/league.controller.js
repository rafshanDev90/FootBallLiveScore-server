const asyncHandler = require('../middleware/asyncHandler');
const leagueService = require('../services/league.service');
const standingService = require('../services/standing.service');

const list = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const options = {
    page: Math.max(1, parseInt(page, 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
  };

  const result = await leagueService.list(options);
  res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
  const league = await leagueService.getById(req.params.id);
  if (!league) {
    const { NotFoundError } = require('../errors');
    throw new NotFoundError('League');
  }
  res.json({ success: true, data: league });
});

const getStandings = asyncHandler(async (req, res) => {
  const { season } = req.query;
  const standing = await standingService.getByLeague(req.params.id, season);
  if (!standing) {
    const { NotFoundError } = require('../errors');
    throw new NotFoundError('Standings');
  }
  res.json({ success: true, data: standing });
});

module.exports = {
  list,
  getById,
  getStandings,
};
