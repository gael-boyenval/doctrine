import type { Finding, PackDefinition, Scope } from "../types.js";
export declare const PATH_CENSUS_PARSER = "parsers/path-census";
export interface PathCensusDebt {
    rule?: string;
    from?: string;
    to?: string;
    severity?: Finding["severity"];
    message?: string;
}
export interface ParsePathCensusOptions {
    pack: PackDefinition;
    scope?: Scope;
    section?: string;
}
export declare function parsePathCensusJson(raw: unknown, opts: ParsePathCensusOptions): Finding[];
/** Invoke donor path-census script with `--json`. Tests inject JSON instead. */
export declare function runPathCensus(opts: {
    cwd: string;
    script: string;
    path?: string;
}): unknown;
