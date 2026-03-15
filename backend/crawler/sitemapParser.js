/**
 * Sitemap Parser
 * Discovers additional URLs from sitemap.xml and robots.txt.
 */

const { normalizeUrl, getBaseDomain } = require('../utils/urlNormalizer');

async function parseSitemap(baseUrl) {
  const urls = new Set();
  const baseDomain = getBaseDomain(baseUrl);

  try {
    // Try robots.txt first to find sitemap location
    const robotsUrl = new URL('/robots.txt', baseUrl).toString();
    const robotsRes = await fetch(robotsUrl, { signal: AbortSignal.timeout(10000) });
    if (robotsRes.ok) {
      const robotsText = await robotsRes.text();
      const sitemapMatches = robotsText.match(/Sitemap:\s*(.+)/gi);
      if (sitemapMatches) {
        for (const match of sitemapMatches) {
          const sitemapUrl = match.replace(/Sitemap:\s*/i, '').trim();
          await fetchSitemapUrls(sitemapUrl, baseDomain, urls);
        }
      }
    }
  } catch (error) {
    console.log('Could not fetch robots.txt:', error.message);
  }

  // Also try default sitemap.xml location
  try {
    const defaultSitemapUrl = new URL('/sitemap.xml', baseUrl).toString();
    await fetchSitemapUrls(defaultSitemapUrl, baseDomain, urls);
  } catch (error) {
    console.log('Could not fetch sitemap.xml:', error.message);
  }

  return [...urls];
}

async function fetchSitemapUrls(sitemapUrl, baseDomain, urls) {
  try {
    const res = await fetch(sitemapUrl, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return;

    const text = await res.text();

    // Simple regex-based XML URL extraction (avoids heavy xml2js dep for this)
    const locMatches = text.match(/<loc>(.*?)<\/loc>/gi);
    if (locMatches) {
      for (const match of locMatches) {
        const url = match.replace(/<\/?loc>/gi, '').trim();
        const normalized = normalizeUrl(url);
        if (normalized && getBaseDomain(normalized) === baseDomain) {
          urls.add(normalized);
        }
      }
    }
  } catch (error) {
    console.log(`Could not fetch sitemap ${sitemapUrl}:`, error.message);
  }
}

module.exports = { parseSitemap };
