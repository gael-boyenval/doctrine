import type { DepcruiseConfigSource } from "../merge-config.js";
import type { Finding, PackDefinition, Scope } from "../types.js";
export interface DepcruiseViolation {
    type?: string;
    from?: string;
    to?: string;
    cycle?: Array<string | {
        name?: string;
    }>;
    rule?: {
        name?: string;
        severity?: string;
    };
}
export interface DepcruiseJson {
    modules?: Array<{
        source?: string;
        dependencies?: Array<{
            resolved?: string;
            circular?: boolean;
            rules?: Array<{
                name?: string;
                severity?: string;
            }>;
        }>;
    }>;
    summary?: {
        violations?: DepcruiseViolation[];
    };
}
export interface ParseDepcruiseOptions {
    pack: PackDefinition;
    scope?: Scope;
    /** When set, keep only findings for this section. */
    section?: string;
}
export declare function parseDepcruiseJson(raw: unknown, opts: ParseDepcruiseOptions): Finding[];
/** One strict depcruise invocation. Tests inject JSON instead of calling this. */
export declare function runDepcruise(opts: {
    cwd: string;
    targets: string[];
    configResolved: DepcruiseConfigSource;
}): unknown;
