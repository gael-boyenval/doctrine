import type { Finding } from "./types.js";
/** Parser-boundary aliases — must not appear on stored findings or JSON. */
export declare const LEGACY_ALIASES: {
    readonly Rule: "ruleId";
    readonly What: "smell";
    readonly Why: "why";
    readonly Use: "howToFix";
    readonly Rerun: "trace";
};
export type LegacyAlias = keyof typeof LEGACY_ALIASES;
/** Map a raw parser object (legacy and/or canonical keys) to a Finding. Aliases are dropped. */
export declare function mapLegacyFinding(raw: Record<string, unknown>): Finding;
/** L2 action cards must be complete before render (spec: rule-card-schema, agent-session-protocol). */
export declare function assertL2Complete(finding: Finding): void;
export declare function assertNoLegacyKeys(value: object): void;
