/**
 * Report Controller
 * Handles generating JSON and PDF reports.
 */

const Scan = require('../models/Scan');
const Page = require('../models/Page');
const Issue = require('../models/Issue');

async function getJsonReport(req, res) {
  try {
    const { scanId } = req.params;
    const scan = await Scan.findById(scanId);

    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }

    const pages = await Page.find({ scanId });
    const issues = await Issue.find({ scanId });

    const report = {
      reportGeneratedAt: new Date().toISOString(),
      scan: {
        url: scan.url,
        status: scan.status,
        score: scan.score,
        pagesScanned: scan.pagesScanned,
        totalIssues: scan.issuesFound,
        startedAt: scan.createdAt,
        completedAt: scan.completedAt,
      },
      pages: pages.map((p) => ({
        url: p.url,
        score: p.score,
        issuesCount: p.issuesCount,
      })),
      issues: issues.map((i) => ({
        page: i.pageUrl,
        ruleId: i.ruleId,
        impact: i.impact,
        description: i.description,
        wcag: i.wcag,
        selector: i.selector,
        htmlSnippet: i.htmlSnippet,
        help: i.help,
        helpUrl: i.helpUrl,
      })),
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="accessibility-report-${scanId}.json"`
    );
    return res.json(report);
  } catch (error) {
    console.error('Error generating JSON report:', error);
    return res.status(500).json({ error: 'Failed to generate report' });
  }
}

async function getPdfReport(req, res) {
  try {
    const { scanId } = req.params;
    const scan = await Scan.findById(scanId);

    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }

    const pages = await Page.find({ scanId });
    const issues = await Issue.find({ scanId });

    // Aggregate severity
    const severity = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    issues.forEach((i) => {
      if (severity[i.impact] !== undefined) severity[i.impact]++;
    });

    // Build HTML for PDF
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1a1a2e; }
        h1 { color: #6c63ff; margin-bottom: 8px; font-size: 28px; }
        h2 { color: #2d2d44; margin: 24px 0 12px; font-size: 20px; border-bottom: 2px solid #6c63ff; padding-bottom: 4px; }
        .meta { color: #666; margin-bottom: 24px; font-size: 14px; }
        .score-box { background: linear-gradient(135deg, #6c63ff, #e040fb); color: white; padding: 24px; border-radius: 12px; text-align: center; margin: 20px 0; }
        .score-box .score { font-size: 48px; font-weight: bold; }
        .score-box .label { font-size: 14px; opacity: 0.9; }
        .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 16px 0; }
        .summary-card { background: #f5f5ff; padding: 16px; border-radius: 8px; text-align: center; }
        .summary-card .count { font-size: 24px; font-weight: bold; color: #6c63ff; }
        .summary-card .label { font-size: 12px; color: #666; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 12px; }
        th { background: #6c63ff; color: white; padding: 8px; text-align: left; }
        td { padding: 8px; border-bottom: 1px solid #eee; }
        tr:nth-child(even) { background: #f9f9ff; }
        .impact-critical { color: #ff1744; font-weight: bold; }
        .impact-serious { color: #ff9100; font-weight: bold; }
        .impact-moderate { color: #ffc400; }
        .impact-minor { color: #00c853; }
        .footer { margin-top: 32px; text-align: center; color: #999; font-size: 11px; }
        code { background: #f0f0f5; padding: 2px 4px; border-radius: 3px; font-size: 11px; }
      </style>
    </head>
    <body>
      <h1>Accessibility Audit Report</h1>
      <div class="meta">
        <strong>URL:</strong> ${scan.url}<br>
        <strong>Scanned:</strong> ${new Date(scan.createdAt).toLocaleString()}<br>
        <strong>Report Generated:</strong> ${new Date().toLocaleString()}
      </div>

      <div class="score-box">
        <div class="score">${scan.score} / 100</div>
        <div class="label">Overall Accessibility Score</div>
      </div>

      <div class="summary-grid">
        <div class="summary-card">
          <div class="count">${scan.pagesScanned}</div>
          <div class="label">Pages Scanned</div>
        </div>
        <div class="summary-card">
          <div class="count">${scan.issuesFound}</div>
          <div class="label">Total Issues</div>
        </div>
        <div class="summary-card">
          <div class="count" style="color: #ff1744;">${severity.critical}</div>
          <div class="label">Critical</div>
        </div>
        <div class="summary-card">
          <div class="count" style="color: #ff9100;">${severity.serious}</div>
          <div class="label">Serious</div>
        </div>
      </div>

      <h2>Page Scores</h2>
      <table>
        <thead>
          <tr><th>Page URL</th><th>Score</th><th>Issues</th></tr>
        </thead>
        <tbody>
          ${pages.map((p) => `<tr><td>${p.url}</td><td>${p.score}/100</td><td>${p.issuesCount}</td></tr>`).join('')}
        </tbody>
      </table>

      <h2>All Issues (${issues.length})</h2>
      <table>
        <thead>
          <tr><th>Page</th><th>Rule</th><th>Impact</th><th>Description</th><th>WCAG</th></tr>
        </thead>
        <tbody>
          ${issues.map((i) => `
            <tr>
              <td>${new URL(i.pageUrl).pathname}</td>
              <td><code>${i.ruleId}</code></td>
              <td class="impact-${i.impact}">${i.impact}</td>
              <td>${i.description}</td>
              <td>${i.wcag.join(', ')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h2>Recommendations</h2>
      <ul style="margin: 12px 0 0 20px; font-size: 13px;">
        <li>Fix all <strong>critical</strong> and <strong>serious</strong> issues first</li>
        <li>Ensure all images have descriptive alt attributes</li>
        <li>Use semantic HTML elements for better screen reader support</li>
        <li>Ensure sufficient color contrast ratios (minimum 4.5:1)</li>
        <li>Make all interactive elements keyboard accessible</li>
        <li>Add proper ARIA labels where needed</li>
      </ul>

      <div class="footer">
        Generated by Accessibility Testing Platform &bull; ${new Date().toLocaleDateString()}
      </div>
    </body>
    </html>`;

    // Generate PDF using Puppeteer
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' },
    });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="accessibility-report-${scanId}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating PDF report:', error);
    return res.status(500).json({ error: 'Failed to generate PDF report' });
  }
}

module.exports = { getJsonReport, getPdfReport };
