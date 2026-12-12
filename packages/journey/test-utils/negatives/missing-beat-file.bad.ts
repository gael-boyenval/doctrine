// @expect-rule: journey-narrative / beat-component-missing
import { test, expect } from '../fixtures/journey'

await journey.enter(entry)
await journey.step('sign-in', 'I sign in', {
  mentalModel: ['I am on a sign-in page.'],
}, async ({ substep }) => {
  await substep('I use the connect bypass', async ({ action, effect }) => {
    await action('I click the connect bypass', { componentName: 'such component', componentFile: 'src/no/such-component.tsx' }, async () => {})
    await effect('I see my account', { componentName: 'profile button', componentFile: 'src/components/header/ProfileButton.tsx' }, async () => {
      await expect(page).toHaveURL(/\/projects/)
    })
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
