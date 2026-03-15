/**
 * Scan Controller
 * Handles starting new accessibility scans.
 */

const Scan = require('../models/Scan');
const { isUrlSafe, isValidUrl } = require('../utils/domainFilter');
const { normalizeUrl } = require('../utils/urlNormalizer');
const { crawlWebsite } = require('../crawler/crawler');

async function startScan(req, res) {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    if (!isValidUrl(url)) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Security check
    const safetyCheck = isUrlSafe(url);
    if (!safetyCheck.safe) {
      return res.status(400).json({ error: safetyCheck.reason });
    }

    const normalizedUrl = normalizeUrl(url);

    // Create scan record
    const scan = await Scan.create({
      url: normalizedUrl,
      status: 'pending',
    });

    // Start crawling in the background
    crawlWebsite(scan._id, normalizedUrl).catch((err) => {
      console.error('Background crawl error:', err.message);
    });

    return res.status(201).json({
      scanId: scan._id,
      url: normalizedUrl,
      status: 'pending',
      message: 'Scan started successfully',
    });
  } catch (error) {
    console.error('Error starting scan:', error);
    return res.status(500).json({ error: 'Failed to start scan' });
  }
}

module.exports = { startScan };
