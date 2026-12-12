// @expect-rule: journey-narrative / branch-target
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('sign-in', 'I sign in', {
  mentalModel: ['I am on a sign-in page.'],
}, async ({ substep }) => {
  await substep('I use the connect bypass', async ({ effect, branchTo }) => {
    await effect('I see my account', async () => {
      await expect(page).toHaveURL(/\/projects/)
    })
    branchTo('USR-D-create-print', 'A signed-in user would create a print.')
  })
})
await journey.outcome('projects stay gated', async () => {})

export const annotation = [
  { type: 'id', description: 'VST-D-open-projects' },
  { type: 'context', description: 'desktop' },
  { type: 'goal', description: 'Open projects.' },
  { type: 'motivation', description: 'See the work.' },
  { type: 'emotional-stakes', description: 'Fear of the wrong account.' },
]
