/** Parser-boundary aliases — must not appear on stored findings or JSON. */
export const LEGACY_ALIASES = {
    Rule: "ruleId",
    What: "smell",
    Why: "why",
    Use: "howToFix",
    Rerun: "trace",
};
const ALIAS_KEYS = new Set(Object.keys(LEGACY_ALIASES));
function asString(value, fallback = "") {
    return typeof value === "string" ? value : fallback;
}
function asNumber(value, fallback) {
    return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function asSeverity(value) {
    return value === "warn" || value === "info" || value === "error" ? value : "error";
}
function asStringArray(value) {
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}
/** Map a raw parser object (legacy and/or canonical keys) to a Finding. Aliases are dropped. */
export function mapLegacyFinding(raw) {
    const canonical = {};
    for (const [key, value] of Object.entries(raw)) {
        if (ALIAS_KEYS.has(key))
            continue;
        canonical[key] = value;
    }
    for (const [alias, field] of Object.entries(LEGACY_ALIASES)) {
        if (canonical[field] == null && raw[alias] != null) {
            canonical[field] = raw[alias];
        }
    }
    const ruleId = asString(canonical.ruleId);
    const finding = {
        ruleId,
        claim: asString(canonical.claim, ruleId),
        why: asString(canonical.why),
        smell: asString(canonical.smell),
        howToFix: asString(canonical.howToFix),
        trace: asString(canonical.trace),
        tier: asNumber(canonical.tier, 0),
        severity: asSeverity(canonical.severity),
        sources: asStringArray(canonical.sources),
    };
    if (typeof canonical.adapterId === "string")
        finding.adapterId = canonical.adapterId;
    if (typeof canonical.packId === "string")
        finding.packId = canonical.packId;
    if (typeof canonical.whyUri === "string")
        finding.whyUri = canonical.whyUri;
    if (canonical.location && typeof canonical.location === "object") {
        finding.location = canonical.location;
    }
    if (canonical.replay && typeof canonical.replay === "object") {
        finding.replay = canonical.replay;
    }
    if (canonical.contrast && typeof canonical.contrast === "object") {
        finding.contrast = canonical.contrast;
    }
    return finding;
}
const L2_REQUIRED = ["claim", "smell", "why", "howToFix", "trace"];
/** L2 action cards must be complete before render (spec: rule-card-schema, agent-session-protocol). */
export function assertL2Complete(finding) {
    for (const field of L2_REQUIRED) {
        const value = finding[field];
        if (typeof value !== "string" || value.trim() === "") {
            throw new Error(`L2 incomplete: missing or empty "${field}" on ruleId ${finding.ruleId || "(unknown)"}`);
        }
    }
}
export function assertNoLegacyKeys(value) {
    for (const key of Object.keys(value)) {
        if (ALIAS_KEYS.has(key)) {
            throw new Error(`legacy alias "${key}" must not appear on stored findings`);
        }
    }
}
