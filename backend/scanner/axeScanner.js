/**
 * Axe Scanner
 * Runs axe-core accessibility analysis on a Playwright page.
 */

const AxeBuilder = require('@axe-core/playwright').default;

async function scanPage(page) {
  try {
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();

    const violations = results.violations.map((violation) => {
      // Get WCAG tags
      const wcagTags = violation.tags.filter(
        (tag) => tag.startsWith('wcag') && !tag.startsWith('wcag2')
          ? false
          : tag.startsWith('wcag')
      );

      return violation.nodes.map((node) => ({
        ruleId: violation.id,
        impact: violation.impact || 'minor',
        description: violation.description,
        help: violation.help,
        helpUrl: violation.helpUrl,
        wcag: wcagTags,
        selector: node.target ? node.target.join(' > ') : '',
        htmlSnippet: node.html || '',
      }));
    });

    // Flatten the array
    const flatViolations = violations.flat();

    // Calculate score: 100 - (violations penalty)
    const totalChecks =
      results.violations.length +
      results.passes.length +
      results.incomplete.length;
    const score =
      totalChecks > 0
        ? Math.round(
            ((results.passes.length) / totalChecks) * 100
          )
        : 100;

    return {
      violations: flatViolations,
      score,
      passesCount: results.passes.length,
      violationsCount: flatViolations.length,
      incompleteCount: results.incomplete.length,
    };
  } catch (error) {
    console.error('Axe scan error:', error.message);
    return {
      violations: [],
      score: 0,
      passesCount: 0,
      violationsCount: 0,
      incompleteCount: 0,
      error: error.message,
    };
  }
}

module.exports = { scanPage };
