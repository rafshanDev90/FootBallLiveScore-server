const asyncHandler = require('../middleware/asyncHandler');
const playerService = require('../services/player.service');

const list = asyncHandler(async (req, res) => {
  const { search, teamId, page = 1, limit = 20 } = req.query;
  const options = {
    page: Math.max(1, parseInt(page, 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
  };

  let result;
  if (search) {
    result = await playerService.search(search, options);
  } else if (teamId) {
    result = await playerService.getByTeam(teamId, options);
  } else {
    result = await playerService.list({}, options);
  }

  res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
  const player = await playerService.getById(req.params.id);
  if (!player) {
    const { NotFoundError } = require('../errors');
    throw new NotFoundError('Player');
  }
  res.json({ success: true, data: player });
});

module.exports = {
  list,
  getById,
};
