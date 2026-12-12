/**
 * CommonJS entry so Playwright can load the linter.
 * The rules stay in lint-journey.mjs, which Node runs as an ES module.
 */

async function assertJourneySpec(input) {
  const { assertJourneySpec: run } = await import('./lint-journey.mjs')
  run(input)
}

module.exports = { assertJourneySpec }
