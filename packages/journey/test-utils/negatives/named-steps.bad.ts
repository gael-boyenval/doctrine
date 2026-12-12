// @expect-rule: TJ-R12 / named-steps
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.outcome('done', async ({ freshPage }) => {})
