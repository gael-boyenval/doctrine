// @expect-rule: journey-narrative / require-goal
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('signs in', async () => {})
await journey.outcome('projects stay gated', async () => {})

export const annotation = [
  { type: 'motivation', description: 'See the work.' },
  { type: 'emotional-stakes', description: 'Fear of the wrong account.' },
]
