import { describe, expect, it } from 'vitest'

import { renderJourneyMarkdown } from './journey-md.ts'

describe('journey.md', () => {
  it('renders the narrative, the beats, and the links', () => {
    const markdown = renderJourneyMarkdown({
      title: 'Opens the door',
      file: '/repo/example/e2e/journeys/opens-the-door.spec.ts',
      generatedAt: '2026-01-01T00:00:00.000Z',
      topology: true,
      annotations: [
        { type: 'actor', description: 'ADA' },
        { type: 'auth', description: 'none' },
        { type: 'user-story', description: 'Ada opens the door.' },
        { type: 'goal', description: 'Get inside.\n\n- only while signed in' },
        { type: 'mental-model', description: 'See what is on the other side.' },
      ],
      checkpoints: [
        {
          kind: 'entry',
          title: '/door',
          route: '/door',
          context: 'journey-page',
          dir: '00-entry-door',
        },
        {
          kind: 'step',
          id: 'enter',
          title: 'opens the door',
          route: '/inside',
          context: 'journey-page',
          dir: '01-enter',
          goal: 'Be on the other side of the door.',
          mentalModel: 'I am at a door.\nI do not know what is inside.',
          substeps: [
            {
              id: '1A',
              title: 'I use the handle',
              beats: [
                {
                  kind: 'action',
                  title: 'I turn the handle',
                  component: 'src/screens/door.tsx',
                  componentName: 'door',
                },
                {
                  kind: 'effect',
                  title: 'I see the room',
                  component: 'src/screens/room.tsx',
                  componentName: 'room',
                  shot: 'component',
                  evidence: {
                    screenshot: 'screenshot--1A--component--room--i-see-the-room.png',
                    accessibility: 'accessibility--1A--component--room--i-see-the-room.yaml',
                  },
                },
              ],
              branches: [
                {
                  journeyId: 'beta-next',
                  stepId: 'continue',
                  description: 'Someone already inside would continue.',
                },
              ],
            },
          ],
        },
        {
          kind: 'outcome',
          title: 'a fresh visit still starts at the door',
          route: '/door',
          context: 'fresh-session',
          dir: '02-outcome',
        },
      ],
    })

    const required = [
      '# Opens the door',
      'generated: 2026-01-01T00:00:00.000Z',
      '**topology:** [connections.yaml](connections.yaml)',
      '**file:** e2e/journeys/opens-the-door.spec.ts',
      '**actor:** ADA',
      '### User story',
      '### Goal',
      '- only while signed in',
      '### Mental model',
      'route: /door',
      '## 1 · opens the door',
      'id: enter',
      '### Goal',
      'Be on the other side of the door.',
      '### user mental-model',
      'I am at a door.',
      '#### 1.A · I use the handle',
      '- action: I turn the handle',
      '  component: door',
      '  `src/screens/door.tsx`',
      '- effect: I see the room',
      '  component: room',
      '  `src/screens/room.tsx`',
      '  shot: component',
      'evidence: I see the room',
      'screenshot--1A--component--room--i-see-the-room.png',
      'accessibility--1A--component--room--i-see-the-room.yaml',
      '> branch not followed: [`beta-next` · `continue`](../beta-next/journey.md) — Someone already inside would continue.',
      '## Outcome · a fresh visit still starts at the door',
      'context: fresh-session',
    ]

    for (const bit of required) expect(markdown).toContain(bit)
  })
})
