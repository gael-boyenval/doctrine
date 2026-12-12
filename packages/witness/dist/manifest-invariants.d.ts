import type { Finding, Manifest, ManifestInvariant } from "./types.js";
export type EnforcedByPin = {
    kind: "rule";
    pack: string;
    rule: string;
} | {
    kind: "pack";
    pack: string;
} | {
    kind: "test";
    path: string;
};
/** Canonical L4 pointer for a manifest invariant id. */
export declare function manifestWhyUri(invariantId: string): string;
/** Parse `enforced_by` pins (`rule:pack/id`, `pack:id`, `test:path`). */
export declare function parseEnforcedBy(pin: string | undefined | null): EnforcedByPin | null;
/** Map legacy `test:…` pins to canonical `rule:pack/id` at emit time. */
export declare function canonicalEnforcedBy(pin: string, mappings?: Record<string, string>): string;
/** Memory pilot — parallel-run phase aliases until root manifest pins land. */
export declare const DEFAULT_TEST_PIN_MAPPINGS: Record<string, string>;
export declare function invariantForRule(manifest: Manifest | undefined, ruleId: string): ManifestInvariant | undefined;
export declare function invariantForWhyUri(manifest: Manifest | undefined, whyUri: string | undefined): ManifestInvariant | undefined;
/** Attach manifest `whyUri` and invariant-backed `why` on emitted findings. */
export declare function enrichFindingsWithManifest(findings: Finding[], manifest: Manifest | undefined): Finding[];
/** List invariants whose `enforced_by` still uses legacy `test:` pins. */
export declare function legacyTestPins(manifest: Manifest | undefined): Array<{
    id: string;
    enforced_by: string;
}>;
