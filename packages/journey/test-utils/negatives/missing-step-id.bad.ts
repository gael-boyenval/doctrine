// @expect-rule: journey-narrative / require-step-id
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('I sign in', async ({ substep }) => {
  await substep('I use the bypass', async ({ effect }) => {
    await effect('I see my projects', async () => {})
  })
})
await journey.outcome('projects stay gated', async () => {})

export const annotation = [
  { type: 'goal', description: 'Open projects.' },
  { type: 'motivation', description: 'See the work.' },
  { type: 'emotional-stakes', description: 'Fear of the wrong account.' },
]
