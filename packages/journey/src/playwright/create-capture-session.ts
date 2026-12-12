/**
 * Open a capture session for one test.
 * The folder name is the actor, the device, and the slug.
 */

import { mkdirSync, rmSync } from 'node:fs'
import path from 'node:path'

import type { TestInfo } from '@playwright/test'

import { captureEnabled, deviceFor, type JourneyConfig, type PersonaInput } from '../define-journey-config.ts'
import { createJourneyCapture, type CaptureSession } from './capture.ts'

export type CaptureConfig = Pick<JourneyConfig<Record<string, PersonaInput>>, 'captureDir' | 'capture' | 'devices'>

export function createCaptureSession(config: CaptureConfig, testInfo: TestInfo): CaptureSession | null {
  if (!captureEnabled(config, testInfo)) return null

  const authoredId = testInfo.annotations.find((annotation) => annotation.type === 'id')?.description?.trim()
  const actor = testInfo.annotations.find((annotation) => annotation.type === 'actor')?.description?.trim()
  const device = deviceFor(config, testInfo)
  if (!authoredId || !actor) {
    throw new Error(`journey capture needs an actor and an id annotation: ${testInfo.title}`)
  }

  const journeyId = `${actor}-${device.id}-${authoredId}`
  const idAnnotation = testInfo.annotations.find((annotation) => annotation.type === 'id')
  if (idAnnotation) idAnnotation.description = journeyId
  const context = testInfo.annotations.find((annotation) => annotation.type === 'context')
  if (context) context.description = device.name
  else testInfo.annotations.push({ type: 'context', description: device.name })

  const journeyDir = path.join(config.captureDir, journeyId)
  rmSync(journeyDir, { recursive: true, force: true })
  mkdirSync(journeyDir, { recursive: true })

  return createJourneyCapture({
    testInfo,
    journeyDir,
    generatedAt: new Date().toISOString(),
  })
}
