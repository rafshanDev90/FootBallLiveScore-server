const { Router } = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const syncService = require('../services/sync.service');

const router = Router();

router.post('/', asyncHandler(async (_req, res) => {
  const result = await syncService.seedAll();
  res.json({ success: true, data: result });
}));

module.exports = router;
