import { findRuleInPacks, loadAllPacks, loadPack } from "./packs.js";
import type { Manifest, ManifestInvariant, PackDefinition, PackRule } from "./types.js";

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
  invariant?: { id: string; statement: string; note?: string };
  path?: string;
}

function defaultTrace(ruleId: string, packId: string): string {
  return `witness gate --pack ${packId} --rule ${ruleId}`;
}

function lookupInvariant(manifest: Manifest | undefined, rule: PackRule): ManifestInvariant | undefined {
  const invariants = manifest?.invariants;
  if (!invariants?.length) return undefined;
  const fromUri = rule.whyUri?.startsWith("manifest:invariants/")
    ? rule.whyUri.slice("manifest:invariants/".length)
    : undefined;
  return invariants.find((entry) => entry.id === rule.ruleId || entry.id === fromUri);
}

export function listPackRules(packId: string): PackRule[] {
  const pack = loadPack(packId);
  if (!pack) {
    throw new Error(`Unknown pack "${packId}"`);
  }
  return pack.rules;
}

export function explainRule(
  ruleId: string,
  opts: { manifest?: Manifest; packs?: PackDefinition[]; path?: string } = {},
): ExplainResult {
  const packs = opts.packs ?? loadAllPacks();
  const hit = findRuleInPacks(ruleId, packs);
  if (!hit) {
    throw new Error(`Unknown rule "${ruleId}"`);
  }

  const { pack, rule } = hit;
  const invariant = lookupInvariant(opts.manifest, rule);
  const why =
    rule.why ??
    invariant?.statement ??
    `Rule ${rule.ruleId} is listed in pack ${pack.id}.`;

  const result: ExplainResult = {
    ruleId: rule.ruleId,
    packId: pack.id,
    claim: rule.claim ?? rule.ruleId,
    why,
    smell: rule.smell ?? "(no live hit — pre-gate catalog)",
    howToFix: rule.howToFix ?? `See pack ${pack.id} rule ${rule.ruleId}.`,
    trace: rule.trace ?? defaultTrace(rule.ruleId, pack.id),
    tier: rule.tier ?? pack.tierDefault ?? 0,
    severity: rule.severity ?? "error",
    sources: rule.sources ?? [],
  };

  if (rule.whyUri) result.whyUri = rule.whyUri;
  if (rule.examples?.length) result.examples = rule.examples;
  if (invariant) {
    result.invariant = {
      id: invariant.id,
      statement: invariant.statement,
      note: invariant.note,
    };
  }
  if (opts.path) result.path = opts.path;

  return result;
}

export function formatExplainHuman(result: ExplainResult): string {
  const lines = [
    `ruleId: ${result.ruleId}`,
    `pack: ${result.packId}`,
    `claim: ${result.claim}`,
    `why: ${result.why}`,
    `smell: ${result.smell}`,
    `howToFix: ${result.howToFix}`,
    `trace: ${result.trace}`,
    `tier: ${result.tier}`,
    `severity: ${result.severity}`,
  ];
  if (result.whyUri) lines.push(`whyUri: ${result.whyUri}`);
  if (result.sources.length) lines.push(`sources: ${result.sources.join(", ")}`);
  if (result.examples?.length) {
    lines.push("examples:");
    for (const example of result.examples) lines.push(`  - ${example}`);
  }
  if (result.invariant) {
    lines.push(`invariant: ${result.invariant.id}`);
    lines.push(`  statement: ${result.invariant.statement}`);
    if (result.invariant.note) lines.push(`  note: ${result.invariant.note}`);
  }
  if (result.path) lines.push(`path: ${result.path}`);
  return lines.join("\n");
}

export function formatRulesList(pack: PackDefinition): string {
  const lines = [`pack: ${pack.id}@${pack.version}`, `rules:`];
  for (const rule of pack.rules) {
    const tier = rule.tier ?? pack.tierDefault ?? 0;
    const claim = rule.claim ? `  ${rule.claim}` : "";
    lines.push(`  ${rule.ruleId}  tier=${tier}${claim}`);
  }
  return lines.join("\n");
}
