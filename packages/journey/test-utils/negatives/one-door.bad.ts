// @expect-rule: TJ-2.4 / one-door
import { test, expect } from '../fixtures/journey'

await journey.step('named', async () => {})
await journey.outcome('done', async ({ freshPage }) => {})
