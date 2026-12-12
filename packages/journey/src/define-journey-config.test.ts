import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import { captureEnabled, defineJourneyConfig, deviceFor, personaFor } from './define-journey-config.ts'

const dirs: string[] = []

function appRoot(): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'journey-config-'))
  dirs.push(dir)
  writeFileSync(path.join(dir, 'VST.md'), '# Visitor\n')
  return dir
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

const desktop = {
  name: 'desktop',
  viewport: { width: 1280, height: 800 },
  colorScheme: 'light' as const,
  locale: 'en-US',
  timezoneId: 'Europe/Paris',
  reducedMotion: 'reduce' as const,
}

const visitor = {
  name: 'Visitor',
  description: 'First visit.',
  file: 'VST.md',
  data: {},
}

describe('defineJourneyConfig', () => {
  it('resolves directories and defaults capture to true', () => {
    const root = appRoot()
    const config = defineJourneyConfig({
      appRoot: root,
      captureDir: 'artifacts',
      devices: { D: desktop },
      personas: { VST: visitor },
    })

    expect(config.appRoot).toBe(root)
    expect(config.captureDir).toBe(path.join(root, 'artifacts'))
    expect(config.capture).toBe(true)
    expect(captureEnabled(config, { title: 'open', tags: [], annotations: [] })).toBe(true)
  })

  it('rejects a persona file that is not on disk', () => {
    const root = appRoot()
    expect(() =>
      defineJourneyConfig({
        appRoot: root,
        captureDir: 'artifacts',
        devices: { D: desktop },
        personas: { MYA: { ...visitor, file: 'missing.md' } },
      }),
    ).toThrow(/missing.md/)
  })

  it('rejects a color scheme the device does not allow', () => {
    expect(() =>
      defineJourneyConfig({
        appRoot: appRoot(),
        captureDir: 'artifacts',
        devices: { D: { ...desktop, colorScheme: 'sepia' as 'light' } },
        personas: { VST: visitor },
      }),
    ).toThrow(/colorScheme/)
  })

  it('rejects a viewport that is not a positive size', () => {
    expect(() =>
      defineJourneyConfig({
        appRoot: appRoot(),
        captureDir: 'artifacts',
        devices: { D: { ...desktop, viewport: { width: 0, height: 800 } } },
        personas: { VST: visitor },
      }),
    ).toThrow(/viewport/)
  })
})

describe('deviceFor', () => {
  it('returns the device named by the annotation', () => {
    const config = defineJourneyConfig({
      appRoot: appRoot(),
      captureDir: 'artifacts',
      devices: { D: desktop },
      personas: { VST: visitor },
    })

    expect(deviceFor(config, {
      title: 'open',
      tags: [],
      annotations: [{ type: 'device', description: 'D' }],
    })).toEqual({ id: 'D', ...desktop })
  })
})

describe('personaFor', () => {
  it('returns the persona named by the actor annotation', () => {
    const config = defineJourneyConfig({
      appRoot: appRoot(),
      captureDir: 'artifacts',
      devices: { D: desktop },
      personas: {
        VST: visitor,
        MYA: { ...visitor, name: 'Maya', data: { email: 'maya@example.com' } },
      },
    })

    expect(personaFor(config, {
      title: 'Maya prints',
      tags: [],
      annotations: [{ type: 'actor', description: 'MYA' }],
    })).toMatchObject({ id: 'MYA', name: 'Maya', data: { email: 'maya@example.com' } })
  })

  it('rejects an actor the config does not list', () => {
    const config = defineJourneyConfig({
      appRoot: appRoot(),
      captureDir: 'artifacts',
      devices: { D: desktop },
      personas: { VST: visitor },
    })
    const test = { title: 'signed in', tags: [], annotations: [{ type: 'actor', description: 'USR' }] }

    expect(() => personaFor(config, test)).toThrow(/USR/)
  })
})

describe('captureEnabled', () => {
  it('asks the function with the test', () => {
    const config = defineJourneyConfig({
      appRoot: appRoot(),
      captureDir: 'artifacts',
      capture: (test) => test.tags.includes('@smoke'),
      devices: { D: desktop },
      personas: { VST: visitor },
    })

    expect(captureEnabled(config, { title: 'smoke', tags: ['@smoke'], annotations: [] })).toBe(true)
    expect(captureEnabled(config, { title: 'full', tags: [], annotations: [] })).toBe(false)
  })
})
