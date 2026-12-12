/** Finding model — frozen in specs/finding-model.md */
export interface ReplayEvidence {
    evalJson?: {
        error?: string;
        selector?: string;
        matched_by?: string;
    };
    pageUrl?: string;
    evalScripts?: string[];
}
export interface Finding {
    ruleId: string;
    claim: string;
    why: string;
    smell: string;
    howToFix: string;
    trace: string;
    tier: number;
    severity: "error" | "warn" | "info";
    sources: string[];
    adapterId?: string;
    packId?: string;
    location?: {
        file?: string;
        line?: number;
        column?: number;
    };
    replay?: ReplayEvidence;
    contrast?: {
        expected: string;
        actual: string;
    };
    whyUri?: string;
    /** Manifest section id that produced this finding (may differ from ruleId). */
    section?: string;
}
export interface Scope {
    pack?: string;
    rule?: string;
    path?: string;
    section?: string;
    since?: string;
    tierMax?: number;
}
export interface FrontierSlice {
    id: string;
    headline: string;
    ruleIds: string[];
    witness: string;
    dependsOn?: string[];
}
export interface WitnessRun {
    witness: string;
    command: string;
    profile: string;
    status: "pass" | "fail" | "error";
    findingCount: number;
    findings: Finding[];
    session?: {
        scope: Scope;
        humanCap: number;
        humanTruncated: number;
        stale: string[];
        /** Gate human stderr excludes review-only warns; JSON keeps full findings. */
        humanFindings?: Finding[];
        frontier?: FrontierSlice[];
    };
    legacyStdout?: {
        format: string;
        lines: string[];
    };
}
export interface PackPin {
    id: string;
    version: string;
}
export interface ManifestAdapter {
    adapterId: string;
    script?: string;
    parser?: string;
    tier: number;
    severity?: "error" | "warn" | "info";
    ruleIds?: string[];
    pack?: string | null;
    manifestPaths?: string[];
    sources?: string[];
}
export interface ManifestInvariant {
    id: string;
    statement: string;
    note?: string;
    enforced_by?: string;
}
export interface ManifestLayer {
    id: string;
    path: string;
    purpose?: string;
    may_import?: string[];
    mayImport?: string[];
}
export interface ManifestPaths {
    /** Default depcruise cruise roots when --path is omitted (e.g. Lueur: src, agent, scripts, e2e). */
    scan_roots?: string[] | string;
    /** Repo-local depcruise config (e.g. `.dependency-cruiser.cjs`) — overrides buildDepcruiseConfig. */
    depcruise_config?: string;
    /** Repo script for path-policy census (e.g. `architecture/path-census.mjs`). */
    path_census?: string;
    [key: string]: unknown;
}
export interface Manifest {
    profile?: string;
    packPins?: PackPin[];
    tierRoster?: number[];
    paths?: ManifestPaths;
    adapters?: ManifestAdapter[];
    sections?: Record<string, number>;
    layers?: ManifestLayer[];
    version?: string;
    root?: string;
    invariants?: ManifestInvariant[];
    doc_tracker_strict?: boolean;
    extensions?: Record<string, unknown>;
    [key: string]: unknown;
}
export interface PackSectionBinding {
    parser?: string;
    adapterId?: string;
    composite?: string;
    /** Review-only sections stay off `witness gate` (warns surface on `check`). */
    reviewOnly?: boolean;
}
export interface DepcruiseForbiddenRule {
    name: string;
    comment?: string;
    severity: "error" | "warn" | "info";
    from: Record<string, unknown>;
    to: Record<string, unknown>;
}
export interface DepcruiseConfig {
    forbidden: DepcruiseForbiddenRule[];
    options: {
        doNotFollow: {
            path: string;
        };
        exclude?: {
            path: string;
        };
    };
}
export interface PackRule {
    ruleId: string;
    adapterId?: string;
    parser?: string;
    composite?: string;
    tier?: number;
    severity?: "error" | "warn" | "info";
    claim?: string;
    why?: string;
    smell?: string;
    howToFix?: string;
    trace?: string;
    whyUri?: string;
    manifestPaths?: string[];
    sources?: string[];
    examples?: string[];
}
export interface PackDefinition {
    id: string;
    version: string;
    description?: string;
    tierDefault?: number;
    dependsOn?: string[];
    failOnWarn?: boolean;
    sections?: Record<string, PackSectionBinding>;
    rules: PackRule[];
}
export interface MergedConfig {
    cwd: string;
    manifest: Manifest;
    profile: string;
    packPins: PackPin[];
    tierRoster: number[];
    packs: PackDefinition[];
    adapters: ManifestAdapter[];
    paths: ManifestPaths;
    layers: ManifestLayer[];
}
export declare const EXPLAIN_KINDS: readonly ["skill", "fixture", "live-browser"];
export type ExplainKind = (typeof EXPLAIN_KINDS)[number];
export interface OrientCheck {
    id: string;
    pack?: string | null;
    adapter?: string;
    tier: number;
    label?: string;
}
export interface OrientResult {
    profile: string;
    packPins: string[];
    tierRoster: number[];
    explainKinds: readonly ExplainKind[];
    scopeFlags: string[];
    packs: Array<{
        id: string;
        version: string;
        ruleIds: string[];
    }>;
    checks: OrientCheck[];
}
export declare const HUMAN_CAP = 5;
export declare const SCOPE_FLAGS: readonly ["--pack", "--rule", "--path", "--section", "--since", "--tier-max"];
