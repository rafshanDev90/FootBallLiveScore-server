const { Router } = require('express');
const asyncHandler = require('../middleware/asyncHandler');

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
}));

module.exports = router;
