const { Router } = require('express');
const matchController = require('../controllers/match.controller');

const router = Router();

router.get('/', matchController.list);
router.get('/live', matchController.getLive);
router.get('/upcoming', matchController.getUpcoming);
router.get('/recent', matchController.getRecent);
router.get('/:id', matchController.getById);

module.exports = router;
