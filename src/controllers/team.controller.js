const asyncHandler = require('../middleware/asyncHandler');
const teamService = require('../services/team.service');
const matchService = require('../services/match.service');

const list = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const options = {
    page: Math.max(1, parseInt(page, 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
  };

  let result;
  if (search) {
    result = await teamService.search(search, options);
  } else {
    result = await teamService.list({}, options);
  }

  res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
  const team = await teamService.getById(req.params.id);
  if (!team) {
    const { NotFoundError } = require('../errors');
    throw new NotFoundError('Team');
  }
  res.json({ success: true, data: team });
});

const getMatches = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const options = {
    page: Math.max(1, parseInt(page, 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
  };

  const team = await teamService.getById(req.params.id);
  if (!team) {
    const { NotFoundError } = require('../errors');
    throw new NotFoundError('Team');
  }

  const filters = { teamId: team.externalId };
  if (status) filters.status = status;

  const result = await matchService.list(filters, options);
  res.json({ success: true, ...result });
});

module.exports = {
  list,
  getById,
  getMatches,
};
