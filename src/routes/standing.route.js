const { Router } = require('express');

const router = Router();

router.get('/:leagueId', async (req, res, next) => {
  const { getByLeague } = require('../services/standing.service');
  const { NotFoundError } = require('../errors');

  try {
    const { season } = req.query;
    const standing = await getByLeague(req.params.leagueId, season);
    if (!standing) throw new NotFoundError('Standings');
    res.json({ success: true, data: standing });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
