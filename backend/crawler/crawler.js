/**
 * Website Crawler
 * BFS crawler that discovers pages, runs accessibility scans, and captures screenshots.
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { extractLinks } = require('./linkExtractor');
const { parseSitemap } = require('./sitemapParser');
const { normalizeUrl, getBaseDomain } = require('../utils/urlNormalizer');
const { scanPage } = require('../scanner/axeScanner');
const Scan = require('../models/Scan');
const Page = require('../models/Page');
const Issue = require('../models/Issue');

const CONCURRENCY = 3;
const PAGE_TIMEOUT = 30000;
const MAX_PAGES = 100; // Safety limit

async function crawlWebsite(scanId, targetUrl) {
  let browser;

  try {
    // Update scan status
    await Scan.findByIdAndUpdate(scanId, { status: 'running' });

    const baseDomain = getBaseDomain(targetUrl);
    const normalizedTarget = normalizeUrl(targetUrl);

    // Initialize queue with target URL
    const queue = [normalizedTarget];
    const visited = new Set();
    const discovered = new Set([normalizedTarget]);

    // Create screenshots directory
    const screenshotsDir = path.join(__dirname, '..', 'screenshots', scanId.toString());
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    // Try sitemap discovery
    try {
      const sitemapUrls = await parseSitemap(targetUrl);
      for (const url of sitemapUrls) {
        if (!discovered.has(url)) {
          queue.push(url);
          discovered.add(url);
        }
      }
      console.log(`Sitemap discovery found ${sitemapUrls.length} URLs`);
    } catch (error) {
      console.log('Sitemap discovery skipped:', error.message);
    }

    // Update discovered count
    await Scan.findByIdAndUpdate(scanId, {
      pagesDiscovered: discovered.size,
    });

    // Launch browser
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    let totalIssues = 0;
    let totalScore = 0;
    let pagesScanned = 0;

    // Process queue with concurrency
    while (queue.length > 0 && pagesScanned < MAX_PAGES) {
      // Take a batch from the queue
      const batch = queue.splice(0, CONCURRENCY);

      const promises = batch.map(async (url) => {
        if (visited.has(url)) return;
        visited.add(url);

        const context = await browser.newContext({
          userAgent:
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AccessibilityAuditBot/1.0',
        });

        const page = await context.newPage();

        // Block heavy resources for performance
        await page.route('**/*.{png,jpg,jpeg,gif,svg,webp,woff,woff2,ttf,eot,mp4,mp3,avi}', (route) =>
          route.abort()
        );

        try {
          await page.goto(url, {
            waitUntil: 'domcontentloaded',
            timeout: PAGE_TIMEOUT,
          });

          // Wait for dynamic content
          await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});

          // Run accessibility scan
          // Unblock images temporarily for axe scanning
          const axeResults = await scanPage(page);

          // Capture screenshot (re-enable images for this)
          const screenshotName = `page_${pagesScanned + 1}.png`;
          const screenshotPath = path.join(screenshotsDir, screenshotName);
          await page.screenshot({ path: screenshotPath, fullPage: false }).catch(() => {});

          // Save page to database
          const pageDoc = await Page.create({
            scanId,
            url,
            score: axeResults.score,
            issuesCount: axeResults.violationsCount,
            screenshotPath: `/screenshots/${scanId}/${screenshotName}`,
          });

          // Save issues to database
          if (axeResults.violations.length > 0) {
            const issueDocs = axeResults.violations.map((v) => ({
              scanId,
              pageId: pageDoc._id,
              pageUrl: url,
              ruleId: v.ruleId,
              impact: v.impact,
              description: v.description,
              help: v.help,
              helpUrl: v.helpUrl,
              wcag: v.wcag,
              selector: v.selector,
              htmlSnippet: v.htmlSnippet,
            }));
            await Issue.insertMany(issueDocs);
          }

          totalIssues += axeResults.violationsCount;
          totalScore += axeResults.score;
          pagesScanned++;

          // Extract links for further crawling
          const links = await extractLinks(page, baseDomain);
          for (const link of links) {
            if (!discovered.has(link) && discovered.size < MAX_PAGES) {
              discovered.add(link);
              queue.push(link);
            }
          }

          // Update scan progress
          await Scan.findByIdAndUpdate(scanId, {
            pagesDiscovered: discovered.size,
            pagesScanned,
            issuesFound: totalIssues,
          });

          console.log(`Scanned [${pagesScanned}/${discovered.size}]: ${url} — ${axeResults.violationsCount} issues`);
        } catch (error) {
          console.error(`Error scanning ${url}:`, error.message);
          pagesScanned++;
          await Scan.findByIdAndUpdate(scanId, { pagesScanned });
        } finally {
          await page.close().catch(() => {});
          await context.close().catch(() => {});
        }
      });

      await Promise.all(promises);
    }

    // Calculate overall score
    const overallScore = pagesScanned > 0 ? Math.round(totalScore / pagesScanned) : 0;

    // Mark scan as completed
    await Scan.findByIdAndUpdate(scanId, {
      status: 'completed',
      score: overallScore,
      pagesScanned,
      issuesFound: totalIssues,
      completedAt: new Date(),
    });

    console.log(`Scan ${scanId} completed: ${pagesScanned} pages, ${totalIssues} issues, score: ${overallScore}`);
  } catch (error) {
    console.error(`Scan ${scanId} failed:`, error.message);
    await Scan.findByIdAndUpdate(scanId, {
      status: 'failed',
      error: error.message,
      completedAt: new Date(),
    });
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

module.exports = { crawlWebsite };
