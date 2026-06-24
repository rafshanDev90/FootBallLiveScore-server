const asyncHandler = require('../middleware/asyncHandler');
const standingService = require('../services/standing.service');

const getByLeague = asyncHandler(async (req, res) => {
  const { season } = req.query;
  const standing = await standingService.getByLeague(req.params.leagueId, season);
  if (!standing) {
    const { NotFoundError } = require('../errors');
    throw new NotFoundError('Standings');
  }
  res.json({ success: true, data: standing });
});

module.exports = {
  getByLeague,
};
