/**
 * Open a capture session for one test.
 * The folder name is the actor, the device, and the slug.
 */
import type { TestInfo } from '@playwright/test';
import { type JourneyConfig, type PersonaInput } from '../define-journey-config.ts';
import { type CaptureSession } from './capture.ts';
export type CaptureConfig = Pick<JourneyConfig<Record<string, PersonaInput>>, 'captureDir' | 'capture' | 'devices'>;
export declare function createCaptureSession(config: CaptureConfig, testInfo: TestInfo): CaptureSession | null;
