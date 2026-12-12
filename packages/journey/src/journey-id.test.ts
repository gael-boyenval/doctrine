import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import { resolveJourneyId, scanGenericBans, scanHelperNavigation, scanLinkScope, scanPaysFor } from './lint-journey.mjs'

const dirs: string[] = []

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function rootWith(file: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'journey-actor-'))
  dirs.push(dir)
  writeFileSync(path.join(dir, file), '# Maya\n')
  return dir
}

const source = `
import { test, expect } from '../fixtures/journey'
test('saves', {
  tag: ['@journey'],
  annotation: [
    { type: 'id', description: 'save-piece' },
    { type: 'actor', description: 'MYA' },
    { type: 'device', description: 'D' },
  ],
}, async () => {})
`

const desktop = [{ id: 'D', viewport: { width: 1280, height: 800 } }]

function rules(input: { source?: string; personas?: { id: string; file: string }[]; devices?: { id: string; viewport?: { width: number; height: number } }[]; appRoot?: string; rel?: string }) {
  return scanGenericBans({
    rel: input.rel ?? 'journeys/saves.spec.ts',
    source: input.source ?? source,
    rerun: 'test',
    fixtureImport: '../fixtures/journey',
    appRoot: input.appRoot,
    personas: input.personas,
    devices: input.devices,
  })
    .map((finding) => finding.rule)
    .filter((rule) => rule.startsWith('journey-narrative /'))
}

describe('actor and device', () => {
  it('builds the folder id from the actor and the device', () => {
    expect(resolveJourneyId('MYA', 'D', 'save-piece')).toBe('MYA-D-save-piece')
  })

  it('accepts a slug and a configured device', () => {
    const appRoot = rootWith('MYA.md')
    const found = rules({
      appRoot,
      personas: [{ id: 'MYA', file: 'MYA.md' }],
      devices: desktop,
    })
    expect(found).not.toContain('journey-narrative / journey-id-shape')
    expect(found).not.toContain('journey-narrative / unknown-actor')
    expect(found).not.toContain('journey-narrative / unknown-device')
    expect(found).not.toContain('journey-narrative / require-device')
  })

  it('rejects an id that already carries the device', () => {
    const authored = source.replace("description: 'save-piece'", "description: 'D-save-piece'")
    expect(rules({ source: authored, devices: desktop })).toContain('journey-narrative / journey-id-shape')
  })

  it('rejects a spec basename that is not persona, device, and id', () => {
    const found = scanGenericBans({
      rel: 'journeys/saves.spec.ts',
      source,
      rerun: 'test',
      fixtureImport: '../fixtures/journey',
      personas: [{ id: 'MYA', file: 'MYA.md' }],
      devices: desktop,
    }).map((finding) => finding.rule)
    expect(found).toContain('journey-config / spec-filename')
  })

  it('allows the spec basename built from the config persona and device', () => {
    const found = scanGenericBans({
      rel: 'journeys/MYA-D-save-piece.spec.ts',
      source,
      rerun: 'test',
      fixtureImport: '../fixtures/journey',
      personas: [{ id: 'MYA', file: 'MYA.md' }],
      devices: desktop,
    }).map((finding) => finding.rule)
    expect(found).not.toContain('journey-config / spec-filename')
  })

  it('skips the filename when the device has no viewport', () => {
    const found = scanGenericBans({
      rel: 'journeys/saves.spec.ts',
      source,
      rerun: 'test',
      fixtureImport: '../fixtures/journey',
      personas: [{ id: 'MYA', file: 'MYA.md' }],
      devices: [{ id: 'D' }],
    }).map((finding) => finding.rule)
    expect(found).not.toContain('journey-config / spec-filename')
  })

  it('rejects an actor the config does not list', () => {
    expect(rules({
      personas: [{ id: 'VST', file: 'VST.md' }],
      devices: desktop,
      appRoot: rootWith('VST.md'),
    })).toContain('journey-narrative / unknown-actor')
  })

  it('rejects a persona whose markdown is missing', () => {
    const appRoot = rootWith('other.md')
    expect(rules({
      appRoot,
      personas: [{ id: 'MYA', file: 'MYA.md' }],
      devices: desktop,
    })).toContain('journey-narrative / actor-file')
  })

  it('rejects a device the config does not list', () => {
    expect(rules({ devices: [{ id: 'M', viewport: { width: 390, height: 844 } }] }))
      .toContain('journey-narrative / unknown-device')
  })

  it('rejects a device with no viewport', () => {
    expect(rules({ devices: [{ id: 'D', viewport: { width: 0, height: 800 } }] }))
      .toContain('journey-narrative / device-viewport')
  })

  it('rejects a link that already names the persona or the device', () => {
    const linked = `${source}
      branchTo('MYA-D-save-piece', 'save-piece', 'Save it instead.')
    `
    expect(rules({ source: linked, devices: desktop })).toContain('journey-narrative / link-slug')
  })
})

describe('link scope', () => {
  const maya = `
    export const annotation = [
      { type: 'id', description: 'create-print' },
      { type: 'actor', description: 'MYA' },
      { type: 'device', description: 'D' },
    ]
    branchTo('save-piece', 'save-piece', 'Save it instead.')
  `
  const save = `
    export const annotation = [
      { type: 'id', description: 'save-piece' },
      { type: 'actor', description: 'MYA' },
      { type: 'device', description: 'D' },
    ]
    await journey.step('save-piece', 'I save', { mentalModel: ['Keep it.'] }, async () => {})
  `
  const visitor = `
    export const annotation = [
      { type: 'id', description: 'open-projects' },
      { type: 'actor', description: 'VST' },
      { type: 'device', description: 'D' },
    ]
    branchTo('create-print', 'make-project', 'A signed-in user would create a print.')
  `

  it('accepts a slug on the same persona and device', () => {
    const rules = scanLinkScope(
      [
        { rel: 'create.spec.ts', source: maya },
        { rel: 'save.spec.ts', source: save },
      ],
      'test',
    ).map((finding) => finding.rule)
    expect(rules).not.toContain('journey-topology / same-persona-device')
    expect(rules).not.toContain('journey-topology / unresolved-journey')
  })

  it('rejects a slug that belongs to another persona', () => {
    const rules = scanLinkScope(
      [
        { rel: 'visitor.spec.ts', source: visitor },
        { rel: 'create.spec.ts', source: maya },
      ],
      'test',
    )
    expect(rules.map((finding) => finding.rule)).toContain('journey-topology / same-persona-device')
    expect(rules[0]?.what).toContain('MYA on D, not VST on D')
  })
})

describe('pays-for', () => {
  const visitor = `
    { type: 'id', description: 'open-projects' },
    { type: 'actor', description: 'VST' },
    { type: 'device', description: 'D' },
  `
  const maya = `
    { type: 'id', description: 'create-print' },
    { type: 'actor', description: 'MYA' },
    { type: 'device', description: 'D' },
    { type: 'pays-for', description: 'VST-D-open-projects' },
  `

  it('accepts a pays-for id that is in the set', () => {
    const rules = scanPaysFor(
      [
        { rel: 'visitor.spec.ts', source: visitor },
        { rel: 'create.spec.ts', source: maya },
      ],
      'test',
    )
    expect(rules).toEqual([])
  })

  it('rejects a pays-for id that is not a journey', () => {
    const rules = scanPaysFor([{ rel: 'create.spec.ts', source: maya }], 'test')
    expect(rules.map((finding) => finding.rule)).toContain('journey-topology / unresolved-journey')
    expect(rules[0]?.what).toContain('VST-D-open-projects')
  })
})

describe('helper navigation', () => {
  it('rejects a helper that opens a page', () => {
    const rules = scanHelperNavigation({
      rel: 'e2e/support/intents.ts',
      source: 'await page.goto(\'/projects\')',
      rerun: 'test',
    })
    expect(rules.map((finding) => finding.rule)).toContain('TJ-3.3 / helper-hidden-navigation')
  })

  it('accepts a helper that only clicks', () => {
    const rules = scanHelperNavigation({
      rel: 'e2e/support/intents.ts',
      source: 'await page.getByRole(\'button\').click()',
      rerun: 'test',
    })
    expect(rules).toEqual([])
  })
})
