import { describe, expect, it } from 'vitest'

import { parseConnectionsYaml, renderConnectionsYaml } from './connections.ts'

describe('connections.yaml', () => {
  it('round-trips a branch and omits empty sections', () => {
    const yaml = renderConnectionsYaml({
      id: 'alpha-open',
      title: 'Opens the door',
      context: 'desktop',
      branches: [
        {
          journey: 'beta-next',
          path: '../beta-next/connections.yaml',
          from: 'enter',
        },
      ],
    })

    expect(yaml).not.toContain('prerequisites:')
    expect(parseConnectionsYaml(yaml)).toMatchObject({
      id: 'alpha-open',
      title: 'Opens the door',
      context: 'desktop',
      branches: [
        {
          journey: 'beta-next',
          path: '../beta-next/connections.yaml',
          from: 'enter',
        },
      ],
    })
  })
})
