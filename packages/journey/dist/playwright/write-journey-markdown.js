/**
 * Playwright-side writer. Capture calls this with the in-memory record.
 * The generator builds the markdown. This file puts journey.md on disk.
 * flow.json is not written.
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { renderJourneyMarkdown } from "../generators/journey-md.js";
export function writeJourneyMarkdown(journeyDir, flow) {
    writeFileSync(path.join(journeyDir, 'journey.md'), renderJourneyMarkdown(flow));
}
