const express = require('express');
const router = express.Router();
const { startScan } = require('../controllers/scanController');

// POST /api/scan — Start a new accessibility scan
router.post('/', startScan);

module.exports = router;
