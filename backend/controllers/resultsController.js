/**
 * Results Controller
 * Handles retrieving scan status and results.
 */

const Scan = require('../models/Scan');
const Page = require('../models/Page');
const Issue = require('../models/Issue');

async function getScanStatus(req, res) {
  try {
    const { scanId } = req.params;
    const scan = await Scan.findById(scanId);

    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }

    return res.json({
      scanId: scan._id,
      url: scan.url,
      status: scan.status,
      pagesDiscovered: scan.pagesDiscovered,
      pagesScanned: scan.pagesScanned,
      issuesFound: scan.issuesFound,
      score: scan.score,
      createdAt: scan.createdAt,
      completedAt: scan.completedAt,
    });
  } catch (error) {
    console.error('Error getting scan status:', error);
    return res.status(500).json({ error: 'Failed to get scan status' });
  }
}

async function getScanResults(req, res) {
  try {
    const { scanId } = req.params;
    const scan = await Scan.findById(scanId);

    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }

    const pages = await Page.find({ scanId }).sort({ issuesCount: -1 });
    const issues = await Issue.find({ scanId });

    // Aggregate severity distribution
    const severityDistribution = {
      critical: 0,
      serious: 0,
      moderate: 0,
      minor: 0,
    };
    issues.forEach((issue) => {
      if (severityDistribution[issue.impact] !== undefined) {
        severityDistribution[issue.impact]++;
      }
    });

    // Aggregate WCAG compliance
    const wcagMap = {};
    issues.forEach((issue) => {
      issue.wcag.forEach((tag) => {
        wcagMap[tag] = (wcagMap[tag] || 0) + 1;
      });
    });

    // Issues per page
    const issuesPerPage = pages.map((p) => ({
      url: p.url,
      path: new URL(p.url).pathname,
      issuesCount: p.issuesCount,
      score: p.score,
    }));

    return res.json({
      scan: {
        scanId: scan._id,
        url: scan.url,
        status: scan.status,
        score: scan.score,
        pagesDiscovered: scan.pagesDiscovered,
        pagesScanned: scan.pagesScanned,
        issuesFound: scan.issuesFound,
        createdAt: scan.createdAt,
        completedAt: scan.completedAt,
      },
      pages,
      issues,
      analytics: {
        severityDistribution,
        wcagCompliance: Object.entries(wcagMap)
          .map(([tag, count]) => ({ tag, count }))
          .sort((a, b) => b.count - a.count),
        issuesPerPage,
      },
    });
  } catch (error) {
    console.error('Error getting scan results:', error);
    return res.status(500).json({ error: 'Failed to get scan results' });
  }
}

module.exports = { getScanStatus, getScanResults };
