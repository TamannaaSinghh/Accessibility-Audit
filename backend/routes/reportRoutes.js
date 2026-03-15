const express = require('express');
const router = express.Router();
const { getJsonReport, getPdfReport } = require('../controllers/reportController');

// GET /api/report/json/:scanId — Download JSON report
router.get('/json/:scanId', getJsonReport);

// GET /api/report/pdf/:scanId — Download PDF report
router.get('/pdf/:scanId', getPdfReport);

module.exports = router;
