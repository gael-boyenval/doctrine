import type { Finding } from "./types.js";

/** Parser-boundary aliases — must not appear on stored findings or JSON. */
export const LEGACY_ALIASES = {
  Rule: "ruleId",
  What: "smell",
  Why: "why",
  Use: "howToFix",
  Rerun: "trace",
} as const;

export type LegacyAlias = keyof typeof LEGACY_ALIASES;

const ALIAS_KEYS = new Set<string>(Object.keys(LEGACY_ALIASES));

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asSeverity(value: unknown): Finding["severity"] {
  return value === "warn" || value === "info" || value === "error" ? value : "error";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

/** Map a raw parser object (legacy and/or canonical keys) to a Finding. Aliases are dropped. */
export function mapLegacyFinding(raw: Record<string, unknown>): Finding {
  const canonical: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(raw)) {
    if (ALIAS_KEYS.has(key)) continue;
    canonical[key] = value;
  }

  for (const [alias, field] of Object.entries(LEGACY_ALIASES)) {
    if (canonical[field] == null && raw[alias] != null) {
      canonical[field] = raw[alias];
    }
  }

  const ruleId = asString(canonical.ruleId);
  const finding: Finding = {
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

  if (typeof canonical.adapterId === "string") finding.adapterId = canonical.adapterId;
  if (typeof canonical.packId === "string") finding.packId = canonical.packId;
  if (typeof canonical.whyUri === "string") finding.whyUri = canonical.whyUri;
  if (canonical.location && typeof canonical.location === "object") {
    finding.location = canonical.location as Finding["location"];
  }
  if (canonical.replay && typeof canonical.replay === "object") {
    finding.replay = canonical.replay as Finding["replay"];
  }
  if (canonical.contrast && typeof canonical.contrast === "object") {
    finding.contrast = canonical.contrast as Finding["contrast"];
  }

  return finding;
}

const L2_REQUIRED = ["claim", "smell", "why", "howToFix", "trace"] as const;

/** L2 action cards must be complete before render (spec: rule-card-schema, agent-session-protocol). */
export function assertL2Complete(finding: Finding): void {
  for (const field of L2_REQUIRED) {
    const value = finding[field];
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error(`L2 incomplete: missing or empty "${field}" on ruleId ${finding.ruleId || "(unknown)"}`);
    }
  }
}

export function assertNoLegacyKeys(value: object): void {
  for (const key of Object.keys(value)) {
    if (ALIAS_KEYS.has(key)) {
      throw new Error(`legacy alias "${key}" must not appear on stored findings`);
    }
  }
}
