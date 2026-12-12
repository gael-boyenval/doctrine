// @expect-rule: journey-narrative / require-mental-model
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('sign-in', 'I sign in', {}, async () => {})
await journey.outcome('projects stay gated', async () => {})

export const annotation = [
  { type: 'goal', description: 'Open projects.' },
  { type: 'motivation', description: 'See the work.' },
  { type: 'emotional-stakes', description: 'Fear of the wrong account.' },
]
