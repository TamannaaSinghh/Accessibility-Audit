/**
 * URL Normalizer
 * Normalizes URLs for consistent comparison and deduplication.
 */

function normalizeUrl(urlString) {
  try {
    const url = new URL(urlString);

    // Only allow http and https
    if (!['http:', 'https:'].includes(url.protocol)) {
      return null;
    }

    // Remove fragment
    url.hash = '';

    // Remove trailing slash (except for root)
    if (url.pathname !== '/' && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.slice(0, -1);
    }

    // Sort query parameters
    const params = new URLSearchParams(url.searchParams);
    const sortedParams = new URLSearchParams([...params.entries()].sort());
    url.search = sortedParams.toString();

    // Lowercase hostname
    return url.toString().toLowerCase();
  } catch {
    return null;
  }
}

function getBaseDomain(urlString) {
  try {
    const url = new URL(urlString);
    return url.hostname;
  } catch {
    return null;
  }
}

module.exports = { normalizeUrl, getBaseDomain };
