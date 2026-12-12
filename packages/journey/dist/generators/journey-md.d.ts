/**
 * Build journey.md from the capture record.
 * Capture passes the record in memory. This does not read flow.json.
 */
export type JourneyAnnotation = {
    type: string;
    description?: string;
};
export type EvidenceFile = {
    screenshot: string;
    accessibility: string;
};
export type JourneyBeat = {
    kind: 'action' | 'effect';
    title: string;
    component?: string;
    componentName?: string;
    shot?: 'page' | 'component';
    evidence?: EvidenceFile;
};
export type JourneyBranch = {
    journeyId: string;
    stepId?: string;
    description: string;
};
export type JourneySubstep = {
    id: string;
    title: string;
    goal?: string;
    mentalModel?: string;
    beats: JourneyBeat[];
    evidence?: EvidenceFile;
    branches?: JourneyBranch[];
    continuations?: JourneyBranch[];
};
export type JourneyCheckpoint = {
    kind: string;
    title: string;
    route: string;
    context?: string;
    dir: string;
    id?: string;
    goal?: string;
    mentalModel?: string | string[];
    substeps?: JourneySubstep[];
    branches?: JourneyBranch[];
    continuations?: JourneyBranch[];
};
export type JourneyFlow = {
    title?: string;
    file?: string;
    generatedAt?: string;
    topology?: boolean;
    annotations?: JourneyAnnotation[];
    checkpoints?: JourneyCheckpoint[];
};
export declare function renderJourneyMarkdown(flow: JourneyFlow): string;
