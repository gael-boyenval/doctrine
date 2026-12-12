// @expect-rule: TJ-2.7 / durable-outcome
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('named', async () => {})
