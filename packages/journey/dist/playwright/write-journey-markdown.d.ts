/**
 * Playwright-side writer. Capture calls this with the in-memory record.
 * The generator builds the markdown. This file puts journey.md on disk.
 * flow.json is not written.
 */
import { type JourneyFlow } from '../generators/journey-md.ts';
export declare function writeJourneyMarkdown(journeyDir: string, flow: JourneyFlow): void;
