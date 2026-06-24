const asyncHandler = require('../middleware/asyncHandler');
const matchService = require('../services/match.service');

const list = asyncHandler(async (req, res) => {
  const { date, status, league: leagueId, team: teamId, page = 1, limit = 20 } = req.query;

  const filters = {};
  if (date) filters.date = date;
  if (status) filters.status = status;
  if (leagueId) filters.leagueId = leagueId;
  if (teamId) filters.teamId = teamId;

  const options = {
    page: Math.max(1, parseInt(page, 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
  };

  const result = await matchService.list(filters, options);
  res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
  const match = await matchService.getById(req.params.id);
  if (!match) {
    const { NotFoundError } = require('../errors');
    throw new NotFoundError('Match');
  }
  res.json({ success: true, data: match });
});

const getLive = asyncHandler(async (_req, res) => {
  const matches = await matchService.getLive();
  res.json({ success: true, data: matches });
});

const getUpcoming = asyncHandler(async (req, res) => {
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 20);
  const matches = await matchService.getUpcoming(limit);
  res.json({ success: true, data: matches });
});

const getRecent = asyncHandler(async (req, res) => {
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 20);
  const matches = await matchService.getRecent(limit);
  res.json({ success: true, data: matches });
});

module.exports = {
  list,
  getById,
  getLive,
  getUpcoming,
  getRecent,
};
