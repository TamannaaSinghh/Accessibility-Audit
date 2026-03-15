const express = require('express');
const router = express.Router();
const { getScanStatus, getScanResults } = require('../controllers/resultsController');

// GET /api/results/status/:scanId — Get scan progress
router.get('/status/:scanId', getScanStatus);

// GET /api/results/:scanId — Get full scan results
router.get('/:scanId', getScanResults);

module.exports = router;
