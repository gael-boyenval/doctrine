import { describe, expect, it } from 'vitest'

import { renderGraphMarkdown } from './graph.ts'

describe('graph.md', () => {
  it('draws one diagram per persona and device', () => {
    const markdown = renderGraphMarkdown([
      {
        id: 'MYA-D-open',
        title: 'Opens the door',
        context: 'desktop',
        branches: [
          {
            journey: 'MYA-D-next',
            path: '../MYA-D-next/connections.yaml',
            from: 'enter',
          },
        ],
      },
      {
        id: 'MYA-D-next',
        title: 'Continues',
        context: 'desktop',
        continuations: [
          {
            journey: 'MYA-D-leave',
            path: '../MYA-D-leave/connections.yaml',
            step: 'leave',
          },
        ],
      },
      {
        id: 'MYA-D-leave',
        title: 'Leaves',
        context: 'desktop',
      },
      {
        id: 'VST-D-alone',
        title: 'Stands alone',
        context: 'desktop',
      },
      {
        id: 'MYA-M-pocket',
        title: 'On a phone',
        context: 'mobile',
      },
    ])

    expect(markdown).toContain('# Journey graph')
    expect(markdown).toContain('## MYA / desktop')
    expect(markdown).toContain('## VST / desktop')
    expect(markdown).toContain('## MYA / mobile')
    expect(markdown).toContain('MYA-D-open -->|branch · enter| MYA-D-next')
    expect(markdown).toContain('MYA-D-next -->|continuation · leave| MYA-D-leave')
    const visitor = markdown.split('## VST / desktop')[1]?.split('## ')[0] ?? ''
    expect(visitor).toContain('VST-D-alone["VST-D-alone"]')
    expect(visitor).not.toContain('MYA-D-open')
    const phone = markdown.split('## MYA / mobile')[1] ?? ''
    expect(phone).toContain('MYA-M-pocket["MYA-M-pocket"]')
    expect(phone).not.toContain('MYA-D-open')
  })
})
