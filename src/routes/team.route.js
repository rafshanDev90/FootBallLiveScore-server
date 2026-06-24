const { Router } = require('express');
const teamController = require('../controllers/team.controller');

const router = Router();

router.get('/', teamController.list);
router.get('/:id', teamController.getById);
router.get('/:id/matches', teamController.getMatches);

module.exports = router;
