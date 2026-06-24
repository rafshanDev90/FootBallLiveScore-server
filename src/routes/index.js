const { Router } = require('express');
const healthRoute = require('./health.route');
const seedRoute = require('./seed.route');
const matchRoute = require('./match.route');
const leagueRoute = require('./league.route');
const teamRoute = require('./team.route');
const playerRoute = require('./player.route');
const standingRoute = require('./standing.route');

const router = Router();

router.use('/health', healthRoute);
router.use('/seed', seedRoute);
router.use('/matches', matchRoute);
router.use('/leagues', leagueRoute);
router.use('/teams', teamRoute);
router.use('/players', playerRoute);
router.use('/standings', standingRoute);

module.exports = router;
