// @expect-rule: journey-narrative / require-substep
import { test, expect } from '../fixtures/journey'

async function openIt(page, { substep }) {
  await page.getByRole('button', { name: /connect/i }).click()
}

await journey.enter(entry)
await journey.step('sign-in', 'I sign in', {
  mentalModel: ['I am on a sign-in page.'],
}, async ({ substep }) => {
  await openIt(page, { substep })
})
await journey.outcome('projects stay gated', async () => {})

export const annotation = [
  { type: 'goal', description: 'Open projects.' },
  { type: 'motivation', description: 'See the work.' },
  { type: 'emotional-stakes', description: 'Fear of the wrong account.' },
]
