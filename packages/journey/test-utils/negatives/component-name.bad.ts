// @expect-rule: journey-narrative / beat-component-name
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('sign-in', 'I sign in', {
  mentalModel: ['I am on a sign-in page.'],
}, async ({ substep }) => {
  await substep('I use the connect bypass', async ({ effect }) => {
    await effect('I see my account', { componentName: 'account menu', componentFile: 'src/components/header/ProfileButton.tsx' }, async () => {
      await expect(page).toHaveURL(/\/projects/)
    })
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
