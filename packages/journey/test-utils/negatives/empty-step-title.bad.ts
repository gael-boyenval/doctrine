// @expect-rule: TJ-R12 / empty-step-title
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('', async () => {})
await journey.outcome('a fresh session shows the project', async () => {})
