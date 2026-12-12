/**
 * Playwright-side writer. Capture calls this with the in-memory record.
 * The generator builds the markdown. This file puts journey.md on disk.
 * flow.json is not written.
 */

import { writeFileSync } from 'node:fs'
import path from 'node:path'

import { renderJourneyMarkdown, type JourneyFlow } from '../generators/journey-md.ts'

export function writeJourneyMarkdown(journeyDir: string, flow: JourneyFlow): void {
  writeFileSync(path.join(journeyDir, 'journey.md'), renderJourneyMarkdown(flow))
}
