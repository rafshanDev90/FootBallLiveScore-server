const { Router } = require('express');
const leagueController = require('../controllers/league.controller');

const router = Router();

router.get('/', leagueController.list);
router.get('/:id', leagueController.getById);
router.get('/:id/standings', leagueController.getStandings);

module.exports = router;
