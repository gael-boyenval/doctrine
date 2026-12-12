import type { Manifest, PackDefinition, PackRule } from "./types.js";
export interface ExplainResult {
    ruleId: string;
    packId: string;
    claim: string;
    why: string;
    smell: string;
    howToFix: string;
    trace: string;
    tier: number;
    severity: "error" | "warn" | "info";
    sources: string[];
    whyUri?: string;
    examples?: string[];
    invariant?: {
        id: string;
        statement: string;
        note?: string;
    };
    path?: string;
}
export declare function listPackRules(packId: string): PackRule[];
export declare function explainRule(ruleId: string, opts?: {
    manifest?: Manifest;
    packs?: PackDefinition[];
    path?: string;
}): ExplainResult;
export declare function formatExplainHuman(result: ExplainResult): string;
export declare function formatRulesList(pack: PackDefinition): string;
