// @expect-rule: journey-narrative / substep-needs-effect
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step(
  'sign-in',
  'I sign in',
  { mentalModel: ['I am on a sign-in page.'] },
  async ({ substep }) => {
    await substep('I click the bypass', async ({ action }) => {
      await action('I click the connect bypass', async () => {})
    })
  }
)
await journey.outcome('projects stay gated', async () => {})

export const annotation = [
  { type: 'goal', description: 'Open projects.' },
  { type: 'motivation', description: 'See the work.' },
  { type: 'emotional-stakes', description: 'Fear of the wrong account.' },
]
