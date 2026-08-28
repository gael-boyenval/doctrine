import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { assertL2Complete, mapLegacyFinding } from "../legacy.js";
import type { Finding, ManifestAdapter, PackDefinition, PackRule, Scope } from "../types.js";

export const CUSTOM_ADAPTER_PARSER = "parsers/custom-adapter";

export interface ParseCustomAdapterOptions {
  pack: PackDefinition;
  adapter: ManifestAdapter;
  section: string;
  scope?: Scope;
}

function asSeverity(value: unknown, fallback: Finding["severity"]): Finding["severity"] {
  return value === "warn" || value === "info" || value === "error" ? value : fallback;
}

function collectFindings(raw: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(raw)) return raw as Array<Record<string, unknown>>;
  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    for (const key of ["findings", "violations", "debt"]) {
      const value = record[key];
      if (Array.isArray(value)) return value as Array<Record<string, unknown>>;
    }
  }
  throw new Error("invalid custom-adapter JSON — expected array or { findings | violations | debt }");
}

function requireRule(pack: PackDefinition, ruleId: string, adapter: ManifestAdapter): PackRule {
  return (
    pack.rules.find((entry) => entry.ruleId === ruleId) ?? {
      ruleId,
      claim: ruleId,
      why: `Adapter ${adapter.adapterId} reported ${ruleId}.`,
      smell: "Custom adapter reported a violation.",
      howToFix: `Fix ${ruleId} and re-run the scoped gate.`,
      trace: `witness gate --rule ${ruleId}`,
      tier: adapter.tier ?? pack.tierDefault ?? 0,
      severity: adapter.severity ?? "error",
      sources: adapter.sources ?? ["custom-adapter"],
    }
  );
}

function scopedTrace(ruleId: string, section: string, file?: string): string {
  const pathFlag = file ? ` --path ${file}` : "";
  return `witness gate --rule ${ruleId} --section ${section}${pathFlag}`;
}

function normalizeAdapterItem(item: Record<string, unknown>): Record<string, unknown> {
  if (typeof item.Rule === "string" || typeof item.What === "string") {
    const mapped = mapLegacyFinding(item);
    return { ...item, ...mapped };
  }
  return item;
}

function smellFor(item: Record<string, unknown>, rule: PackRule): string {
  if (typeof item.smell === "string" && item.smell.trim()) return item.smell;
  if (typeof item.message === "string" && item.message.trim()) return item.message;
  const file = typeof item.file === "string" ? item.file : undefined;
  return rule.smell ?? `Violation for ${rule.ruleId}${file ? ` at ${file}` : ""}.`;
}

export function parseCustomAdapterJson(raw: unknown, opts: ParseCustomAdapterOptions): Finding[] {
  const findings: Finding[] = [];
  const allowedRuleIds = new Set(opts.adapter.ruleIds ?? []);

  for (const rawItem of collectFindings(raw)) {
    const item = normalizeAdapterItem(rawItem);
    const ruleId =
      (typeof item.ruleId === "string" && item.ruleId) ||
      (typeof item.rule === "string" && item.rule) ||
      opts.adapter.ruleIds?.[0];
    if (!ruleId) continue;
    if (allowedRuleIds.size && !allowedRuleIds.has(ruleId)) continue;
    if (opts.scope?.rule && opts.scope.rule !== ruleId) continue;

    const rule = requireRule(opts.pack, ruleId, opts.adapter);
    const file =
      (typeof item.file === "string" && item.file) ||
      (item.location && typeof item.location === "object" && typeof (item.location as { file?: string }).file === "string"
        ? (item.location as { file: string }).file
        : undefined);

    const finding: Finding = {
      ruleId,
      claim: (typeof item.claim === "string" && item.claim) || rule.claim || ruleId,
      why: (typeof item.why === "string" && item.why) || rule.why || `Rule ${ruleId}.`,
      smell: smellFor(item, rule),
      howToFix:
        (typeof item.howToFix === "string" && item.howToFix) ||
        rule.howToFix ||
        "Fix the reported drift and re-run the scoped gate.",
      trace:
        (typeof item.trace === "string" && item.trace) || scopedTrace(ruleId, opts.section, file),
      tier: (typeof item.tier === "number" && item.tier) || rule.tier || opts.pack.tierDefault || 0,
      severity: asSeverity(item.severity, rule.severity ?? opts.adapter.severity ?? "error"),
      sources: Array.isArray(item.sources)
        ? (item.sources as string[])
        : rule.sources ?? opts.adapter.sources ?? ["custom-adapter"],
      packId: opts.pack.id,
      adapterId: opts.adapter.adapterId,
      section: opts.section,
    };
    if (typeof item.whyUri === "string") finding.whyUri = item.whyUri;
    else if (rule.whyUri) finding.whyUri = rule.whyUri;
    if (file) finding.location = { file };
    if (item.contrast && typeof item.contrast === "object") {
      finding.contrast = item.contrast as Finding["contrast"];
    }
    if (item.replay && typeof item.replay === "object") {
      finding.replay = item.replay as Finding["replay"];
    }
    assertL2Complete(finding);
    findings.push(finding);
  }

  return findings;
}

export function findManifestAdapter(
  adapters: ManifestAdapter[],
  adapterId: string,
): ManifestAdapter | null {
  return adapters.find((entry) => entry.adapterId === adapterId) ?? null;
}

/** Run a manifest-registered adapter script (`--json`, optional `--path` / `--strict`). */
export function runCustomAdapter(opts: {
  cwd: string;
  adapter: ManifestAdapter;
  path?: string;
  strict?: boolean;
}): unknown {
  const script = opts.adapter.script;
  if (!script) {
    throw new Error(`adapter ${opts.adapter.adapterId} has no script`);
  }
  const scriptPath = join(opts.cwd, script);
  if (!existsSync(scriptPath)) {
    throw new Error(`custom-adapter script not found: ${script}`);
  }

  const args = [scriptPath, "--json"];
  if (opts.path) args.push("--path", opts.path);
  if (opts.strict) args.push("--strict");

  try {
    const stdout = execFileSync(process.execPath, args, {
      cwd: opts.cwd,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      env: {
        ...process.env,
        WITNESS_SCOPE_PATH: opts.path ?? "",
        WITNESS_ADAPTER_ID: opts.adapter.adapterId,
      },
    });
    return JSON.parse(stdout) as unknown;
  } catch (error) {
    const err = error as { stdout?: string };
    if (typeof err.stdout === "string" && err.stdout.trim()) {
      return JSON.parse(err.stdout) as unknown;
    }
    throw error instanceof Error ? error : new Error(String(error));
  }
}
