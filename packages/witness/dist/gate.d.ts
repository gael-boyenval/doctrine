import type { MergedConfig, Scope, WitnessRun } from "./types.js";
export declare const GATE_STUB_MESSAGE = "no parsers yet";
export type GateAudience = "gate" | "review";
export interface GateOptions {
    audience?: GateAudience;
    /** Injected depcruise JSON — tests use fixtures; skips the process spawn. */
    depcruiseJson?: unknown;
    /** Injected path-census JSON — tests use fixtures; skips the process spawn. */
    pathCensusJson?: unknown;
    /** Per-adapter injected JSON — tests use fixtures; skips script spawn. */
    adapterJson?: Record<string, unknown>;
}
export declare class ParserNotImplementedError extends Error {
    parserId: string;
    constructor(parserId: string);
}
export declare class CompositeNotImplementedError extends Error {
    compositeId: string;
    constructor(compositeId: string);
}
export declare function runGateStub(config: MergedConfig, command: string, scope?: Scope): WitnessRun;
export declare function runGate(config: MergedConfig, command: string, scope?: Scope, options?: GateOptions): WitnessRun;
export declare function runCheck(config: MergedConfig, command: string, scope?: Scope, options?: Omit<GateOptions, "audience">): WitnessRun;
