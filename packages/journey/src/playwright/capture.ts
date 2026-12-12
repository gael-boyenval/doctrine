/**
 * Generic journey capture. The host picks the directory and turns capture on.
 * This file writes evidence and journey.md. It does not choose paths or git state.
 */

import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import type { Locator, Page, TestInfo } from '@playwright/test'

import { renderConnectionsYaml, type ConnectionRef } from '../generators/connections.ts'
import { writeJourneyMarkdown } from './write-journey-markdown.ts'

export type CaptureKind = 'entry' | 'step' | 'observe' | 'outcome'

export type CheckpointMeta = {
  kind: CaptureKind
  title: string
  context?: 'fresh-session' | 'journey-page'
}

export type EvidenceFile = {
  screenshot: string
  accessibility: string
}

export type BeatRecord = {
  kind: 'action' | 'effect'
  title: string
  component: string
  componentName: string
  shot?: 'page' | 'component'
  evidence?: EvidenceFile
}

export type BranchRecord = {
  journeyId: string
  stepId: string
  description: string
}

export type SubstepRecord = {
  id: string
  title: string
  goal?: string
  mentalModel?: string
  beats: BeatRecord[]
  evidence?: EvidenceFile
  branches: BranchRecord[]
  continuations?: BranchRecord[]
}

type FlowCheckpoint = {
  index: number
  kind: CaptureKind
  title: string
  route: string
  context: string
  dir: string
  id?: string
  goal?: string
  mentalModel?: string | string[]
  substeps?: SubstepRecord[]
  branches?: BranchRecord[]
  continuations?: BranchRecord[]
}

export type CaptureTarget = 'page' | Locator

export type CaptureSession = {
  checkpoint: (page: Page, meta: CheckpointMeta) => Promise<void>
  beginStep: (
    page: Page,
    meta: { id: string; title: string; goal?: string; mentalModel: string | string[] }
  ) => Promise<{
    stepNumber: number
    captureTarget: (target: CaptureTarget, token: string) => Promise<EvidenceFile>
    finish: (narrative: {
      substeps: SubstepRecord[]
      branches: BranchRecord[]
      continuations: BranchRecord[]
    }) => Promise<void>
  }>
}

const CHECKPOINT_PAD = 2

export function slugify(value: string): string {
  const lowered = value.toLowerCase()
  const parts: string[] = []
  let buf = ''
  for (const ch of lowered) {
    const ok = (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')
    if (ok) {
      buf += ch
    } else if (buf.length > 0) {
      parts.push(buf)
      buf = ''
    }
  }
  if (buf.length > 0) parts.push(buf)
  return parts.join('-')
}

function sanitizeRoute(url: string): string {
  try {
    return new URL(url).pathname
  } catch {
    const q = url.indexOf('?')
    return q === -1 ? url : url.slice(0, q)
  }
}

function padIndex(index: number): string {
  return String(index).padStart(CHECKPOINT_PAD, '0')
}

function toConnection(branch: BranchRecord, field: 'from' | 'step', id: string): ConnectionRef {
  const ref: ConnectionRef = {
    journey: branch.journeyId,
    path: `../${branch.journeyId}/connections.yaml`,
  }
  if (field === 'from') ref.from = id
  else ref.step = branch.stepId
  return ref
}

function checkpointConnections(checkpoint: FlowCheckpoint): {
  branches: ConnectionRef[]
  continuations: ConnectionRef[]
} {
  if (checkpoint.kind !== 'step' || !checkpoint.id) {
    return { branches: [], continuations: [] }
  }
  const id = checkpoint.id
  const branchRecords = [
    ...(checkpoint.branches ?? []),
    ...(checkpoint.substeps ?? []).flatMap((substep) => substep.branches ?? []),
  ]
  const continuationRecords = [
    ...(checkpoint.continuations ?? []),
    ...(checkpoint.substeps ?? []).flatMap((substep) => substep.continuations ?? []),
  ]
  return {
    branches: branchRecords.map((branch) => toConnection(branch, 'from', id)),
    continuations: continuationRecords.map((branch) => toConnection(branch, 'step', id)),
  }
}

function collectConnections(checkpoints: FlowCheckpoint[]): {
  branches: ConnectionRef[]
  continuations: ConnectionRef[]
} {
  const branches: ConnectionRef[] = []
  const continuations: ConnectionRef[] = []
  for (const checkpoint of checkpoints) {
    const found = checkpointConnections(checkpoint)
    branches.push(...found.branches)
    continuations.push(...found.continuations)
  }
  return { branches, continuations }
}

async function writeEvidence(
  page: Page,
  target: CaptureTarget,
  dir: string,
  screenshot: string,
  accessibility: string
): Promise<EvidenceFile> {
  const shotPath = path.join(dir, screenshot)
  const treePath = path.join(dir, accessibility)
  if (target === 'page') {
    await page.screenshot({
      path: shotPath,
      fullPage: false,
      animations: 'disabled',
    })
    writeFileSync(treePath, await page.locator('body').ariaSnapshot())
  } else {
    await target.screenshot({ path: shotPath, animations: 'disabled' })
    writeFileSync(treePath, await target.ariaSnapshot())
  }
  return { screenshot, accessibility }
}

export function createJourneyCapture(input: {
  testInfo: TestInfo
  journeyDir: string
  generatedAt: string
}): CaptureSession {
  const { testInfo, journeyDir, generatedAt } = input
  const checkpoints: FlowCheckpoint[] = []
  let ordinal = 0

  const nextDirName = (slug: string) => {
    ordinal += 1
    return `${padIndex(ordinal)}-${slugify(slug)}`
  }

  const annotation = (type: string) =>
    testInfo.annotations.find((item) => item.type === type)?.description?.trim() ?? ''

  const publish = () => {
    const journeyId = annotation('id')
    const context = annotation('context')
    const { branches, continuations } = collectConnections(checkpoints)
    if (journeyId && context) {
      writeFileSync(
        path.join(journeyDir, 'connections.yaml'),
        renderConnectionsYaml({
          id: journeyId,
          title: testInfo.title,
          context,
          branches,
          continuations,
        })
      )
    }
    writeJourneyMarkdown(journeyDir, {
      title: testInfo.title,
      file: (testInfo as { _requireFile?: string })._requireFile || testInfo.file,
      generatedAt,
      topology: Boolean(journeyId),
      annotations: testInfo.annotations,
      checkpoints,
    })
  }

  return {
    async beginStep(page, meta) {
      const stepNumber = checkpoints.filter((checkpoint) => checkpoint.kind === 'step').length + 1
      const dirName = nextDirName(meta.id)
      const index = ordinal
      const dir = path.join(journeyDir, dirName)
      const route = sanitizeRoute(page.url())
      mkdirSync(dir, { recursive: true })
      await writeEvidence(page, 'page', dir, 'screenshot.png', 'accessibility.yaml')

      return {
        stepNumber,
        captureTarget(target, token) {
          return writeEvidence(
            page,
            target,
            dir,
            `screenshot--${token}.png`,
            `accessibility--${token}.yaml`
          )
        },
        async finish(narrative) {
          checkpoints.push({
            index,
            kind: 'step',
            title: meta.title,
            route,
            context: 'journey-page',
            dir: dirName,
            id: meta.id,
            goal: meta.goal,
            mentalModel: meta.mentalModel,
            substeps: narrative.substeps,
            branches: narrative.branches,
            continuations: narrative.continuations,
          })
          writeFileSync(
            path.join(dir, 'state.json'),
            JSON.stringify(
              {
                index,
                kind: 'step',
                id: meta.id,
                title: meta.title,
                goal: meta.goal,
                route,
                mentalModel: meta.mentalModel,
                substeps: narrative.substeps,
                branches: narrative.branches,
                continuations: narrative.continuations,
              },
              null,
              2
            )
          )
          publish()
        },
      }
    },

    async checkpoint(page, meta) {
      if (meta.kind === 'entry') {
        checkpoints.push({
          index: ordinal,
          kind: meta.kind,
          title: meta.title,
          route: sanitizeRoute(page.url()),
          context: meta.context ?? 'journey-page',
          dir: '',
        })
        publish()
        return
      }

      const dirName = nextDirName(meta.kind === 'outcome' ? 'outcome' : meta.title)
      const index = ordinal
      const dir = path.join(journeyDir, dirName)
      mkdirSync(dir, { recursive: true })

      const evidence = await writeEvidence(page, 'page', dir, 'screenshot.png', 'accessibility.yaml')
      const route = sanitizeRoute(page.url())
      const context = meta.context ?? 'journey-page'
      writeFileSync(
        path.join(dir, 'state.json'),
        JSON.stringify(
          {
            index,
            kind: meta.kind,
            title: meta.title,
            route,
            context,
            screenshot: evidence.screenshot,
            accessibility: evidence.accessibility,
          },
          null,
          2
        )
      )

      checkpoints.push({
        index,
        kind: meta.kind,
        title: meta.title,
        route,
        context,
        dir: dirName,
      })

      publish()

      await testInfo.attach(`${dirName}-screenshot`, {
        path: path.join(dir, evidence.screenshot),
        contentType: 'image/png',
      })
      await testInfo.attach(`${dirName}-accessibility`, {
        path: path.join(dir, evidence.accessibility),
        contentType: 'text/yaml',
      })
    },
  }
}
