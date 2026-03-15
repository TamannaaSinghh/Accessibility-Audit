/**
 * Link Extractor
 * Extracts internal links from a Playwright page.
 */

const { normalizeUrl, getBaseDomain } = require('../utils/urlNormalizer');

async function extractLinks(page, baseDomain) {
  try {
    const links = await page.$$eval('a[href]', (anchors) =>
      anchors.map((a) => a.href).filter((href) => href && href.startsWith('http'))
    );

    const internalLinks = [];
    for (const link of links) {
      const normalized = normalizeUrl(link);
      if (!normalized) continue;

      const linkDomain = getBaseDomain(normalized);
      if (linkDomain === baseDomain) {
        // Filter out non-page resources
        const url = new URL(normalized);
        const ext = url.pathname.split('.').pop().toLowerCase();
        const skipExtensions = [
          'jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'ico',
          'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
          'zip', 'rar', 'tar', 'gz',
          'mp3', 'mp4', 'avi', 'mov', 'wmv',
          'css', 'js', 'json', 'xml',
        ];
        if (!skipExtensions.includes(ext)) {
          internalLinks.push(normalized);
        }
      }
    }

    return [...new Set(internalLinks)];
  } catch (error) {
    console.error('Error extracting links:', error.message);
    return [];
  }
}

module.exports = { extractLinks };
