/**
 * Generic journey capture. The host picks the directory and turns capture on.
 * This file writes evidence and journey.md. It does not choose paths or git state.
 */
import type { Locator, Page, TestInfo } from '@playwright/test';
export type CaptureKind = 'entry' | 'step' | 'observe' | 'outcome';
export type CheckpointMeta = {
    kind: CaptureKind;
    title: string;
    context?: 'fresh-session' | 'journey-page';
};
export type EvidenceFile = {
    screenshot: string;
    accessibility: string;
};
export type BeatRecord = {
    kind: 'action' | 'effect';
    title: string;
    component: string;
    componentName: string;
    shot?: 'page' | 'component';
    evidence?: EvidenceFile;
};
export type BranchRecord = {
    journeyId: string;
    stepId: string;
    description: string;
};
export type SubstepRecord = {
    id: string;
    title: string;
    goal?: string;
    mentalModel?: string;
    beats: BeatRecord[];
    evidence?: EvidenceFile;
    branches: BranchRecord[];
    continuations?: BranchRecord[];
};
export type CaptureTarget = 'page' | Locator;
export type CaptureSession = {
    checkpoint: (page: Page, meta: CheckpointMeta) => Promise<void>;
    beginStep: (page: Page, meta: {
        id: string;
        title: string;
        goal?: string;
        mentalModel: string | string[];
    }) => Promise<{
        stepNumber: number;
        captureTarget: (target: CaptureTarget, token: string) => Promise<EvidenceFile>;
        finish: (narrative: {
            substeps: SubstepRecord[];
            branches: BranchRecord[];
            continuations: BranchRecord[];
        }) => Promise<void>;
    }>;
};
export declare function slugify(value: string): string;
export declare function createJourneyCapture(input: {
    testInfo: TestInfo;
    journeyDir: string;
    generatedAt: string;
}): CaptureSession;
