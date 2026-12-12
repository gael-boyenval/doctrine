// @expect-rule: journey-narrative / link-slug
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('sign-in', 'I sign in', {
  mentalModel: ['I am on a sign-in page.'],
}, async ({ substep }) => {
  await substep('I use the connect bypass', async ({ effect, branchTo }) => {
    await effect('I see my account', async () => {
      await expect(page).toHaveURL(/\/projects/)
    })
    branchTo('MYA-D-create-print', 'make-project', 'A signed-in user would create a print.')
  })
})
await journey.outcome('projects stay gated', async () => {})

export const annotation = [
  { type: 'id', description: 'open-projects' },
  { type: 'actor', description: 'VST' },
  { type: 'device', description: 'D' },
  { type: 'goal', description: 'Open projects.' },
  { type: 'motivation', description: 'See the work.' },
  { type: 'emotional-stakes', description: 'Fear of the wrong account.' },
]
