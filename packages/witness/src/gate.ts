import { buildDepcruiseConfig } from "./merge-config.js";
import { loadAllPacks, loadPack } from "./packs.js";
import { parseDepcruiseJson, runDepcruise } from "./parsers/depcruise.js";
import { buildWitnessRun } from "./render.js";
import type { Finding, MergedConfig, PackDefinition, PackSectionBinding, Scope, WitnessRun } from "./types.js";

export const GATE_STUB_MESSAGE = "no parsers yet";

const UNIMPLEMENTED_PARSERS = new Set(["parsers/knip", "parsers/vitest", "parsers/rev-dep"]);
const DEPCRUISE_PARSER = "parsers/depcruise";
const KIT_FOREIGN_COMPOSITE = "kit-foreign-use";

export type GateAudience = "gate" | "review";

export interface GateOptions {
  audience?: GateAudience;
  /** Injected depcruise JSON — tests use fixtures; skips the process spawn. */
  depcruiseJson?: unknown;
}

export class ParserNotImplementedError extends Error {
  constructor(public parserId: string) {
    super(`parser not implemented: ${parserId}`);
    this.name = "ParserNotImplementedError";
  }
}

export class CompositeNotImplementedError extends Error {
  constructor(public compositeId: string) {
    super(`composite not implemented: ${compositeId}`);
    this.name = "CompositeNotImplementedError";
  }
}

interface WorkItem {
  pack: PackDefinition;
  sectionId: string;
  binding: PackSectionBinding;
}

export function runGateStub(
  config: MergedConfig,
  command: string,
  scope: Scope = {},
): WitnessRun {
  return buildWitnessRun({
    witness: scope.pack ?? "orchestrator",
    command,
    profile: config.profile,
    status: "pass",
    findings: [],
    scope,
  });
}

function packsForScope(config: MergedConfig, scope: Scope): PackDefinition[] {
  if (scope.pack) {
    const pinned = config.packs.find((pack) => pack.id === scope.pack);
    if (pinned) return [pinned];
    const loaded = loadPack(scope.pack);
    if (!loaded) throw new Error(`Unknown pack "${scope.pack}"`);
    return [loaded];
  }
  return config.packs.length ? config.packs : loadAllPacks();
}

function resolveWork(config: MergedConfig, scope: Scope): WorkItem[] {
  const packs = packsForScope(config, scope);
  const items: WorkItem[] = [];

  for (const pack of packs) {
    const sections = pack.sections ?? {};
    const sectionIds = scope.section ? [scope.section] : Object.keys(sections);
    for (const sectionId of sectionIds) {
      const binding = sections[sectionId];
      if (!binding) {
        if (scope.section) {
          throw new Error(`Unknown section "${sectionId}"`);
        }
        continue;
      }
      if (scope.rule) {
        const rule = pack.rules.find((entry) => entry.ruleId === scope.rule);
        if (rule) {
          const matches =
            rule.ruleId === sectionId ||
            (rule.parser && rule.parser === binding.parser) ||
            (rule.composite && rule.composite === binding.composite);
          if (!matches) continue;
        }
      }
      items.push({ pack, sectionId, binding });
    }
  }

  if (scope.section && items.length === 0) {
    throw new Error(`Unknown section "${scope.section}"`);
  }

  return items;
}

function explicitlyRequested(scope: Scope): boolean {
  return Boolean(scope.section || scope.rule);
}

function usesDepcruise(binding: PackSectionBinding): boolean {
  return binding.parser === DEPCRUISE_PARSER;
}

function pathMatches(file: string, pattern: string): boolean {
  if (!pattern.includes("*")) return file.includes(pattern);
  const prefix = pattern.split("*")[0]!.replace(/\/$/, "");
  return file.startsWith(prefix);
}

function filterByPath(findings: Finding[], path: string): Finding[] {
  return findings.filter((finding) => {
    if (finding.location?.file && pathMatches(finding.location.file, path)) return true;
    return finding.sources.some((source) => pathMatches(source, path));
  });
}

function isReviewOnlyWarn(item: WorkItem | undefined, finding: Finding): boolean {
  if (finding.severity !== "warn") return false;
  if (item?.binding.reviewOnly) return true;
  return finding.ruleId === KIT_FOREIGN_COMPOSITE || finding.section === KIT_FOREIGN_COMPOSITE;
}

function gateStatus(findings: Finding[], packs: PackDefinition[], work: WorkItem[]): WitnessRun["status"] {
  const bySection = new Map(work.map((item) => [item.sectionId, item]));
  const gateFindings = findings.filter((f) => !isReviewOnlyWarn(bySection.get(f.section ?? f.ruleId), f));
  return statusFor(gateFindings, packs);
}

function statusFor(findings: Finding[], packs: PackDefinition[]): WitnessRun["status"] {
  const failOnWarn = packs.some((pack) => pack.failOnWarn);
  if (findings.some((finding) => finding.severity === "error")) return "fail";
  if (failOnWarn && findings.some((finding) => finding.severity === "warn")) return "fail";
  return "pass";
}

function allowedTiers(config: MergedConfig, scope: Scope): Set<number> {
  const roster = config.tierRoster.length ? config.tierRoster : [0];
  const cap = scope.tierMax;
  return new Set(roster.filter((tier) => cap == null || tier <= cap));
}

export function runGate(
  config: MergedConfig,
  command: string,
  scope: Scope = {},
  options: GateOptions = {},
): WitnessRun {
  const audience = options.audience ?? "gate";
  const work = resolveWork(config, scope);

  if (work.length === 0) {
    return runGateStub(config, command, scope);
  }

  const depcruiseItems = work.filter((item) => usesDepcruise(item.binding));
  const otherItems = work.filter((item) => !usesDepcruise(item.binding));
  const stale: string[] = [];

  for (const item of otherItems) {
    if (item.binding.parser && UNIMPLEMENTED_PARSERS.has(item.binding.parser)) {
      if (explicitlyRequested(scope)) {
        throw new ParserNotImplementedError(item.binding.parser);
      }
      stale.push(`section:${item.sectionId}`);
      continue;
    }
    if (item.binding.parser && item.binding.parser !== DEPCRUISE_PARSER) {
      if (explicitlyRequested(scope)) {
        throw new ParserNotImplementedError(item.binding.parser);
      }
      stale.push(`section:${item.sectionId}`);
      continue;
    }
    if (item.binding.composite) {
      if (explicitlyRequested(scope)) {
        throw new CompositeNotImplementedError(item.binding.composite);
      }
      stale.push(`section:${item.sectionId}`);
    }
  }

  let findings: Finding[] = [];

  if (depcruiseItems.length) {
    const pack = depcruiseItems[0]!.pack;
    const json =
      options.depcruiseJson ??
      runDepcruise({
        cwd: config.cwd,
        layers: config.layers,
        path: scope.path,
        config: buildDepcruiseConfig(config.layers),
      });
    const requestedSections = new Set(depcruiseItems.map((item) => item.sectionId));
    const parsed = parseDepcruiseJson(json, { pack, scope: { ...scope, section: undefined, rule: undefined } });
    findings = parsed.filter((finding) => finding.section && requestedSections.has(finding.section));
    if (scope.rule) findings = findings.filter((finding) => finding.ruleId === scope.rule);
  }

  if (scope.path) findings = filterByPath(findings, scope.path);

  const tiers = allowedTiers(config, scope);
  findings = findings.filter((finding) => tiers.has(finding.tier));

  const packs = [...new Set(work.map((item) => item.pack))];
  const status =
    audience === "gate" ? gateStatus(findings, packs, work) : statusFor(findings, packs);

  const bySection = new Map(work.map((item) => [item.sectionId, item]));
  const humanFindings =
    audience === "gate"
      ? findings.filter((f) => !isReviewOnlyWarn(bySection.get(f.section ?? f.ruleId), f))
      : findings;

  return buildWitnessRun({
    witness: scope.pack ?? "orchestrator",
    command,
    profile: config.profile,
    status,
    findings,
    scope,
    stale,
    humanFindings,
  });
}

export function runCheck(
  config: MergedConfig,
  command: string,
  scope: Scope = {},
  options: Omit<GateOptions, "audience"> = {},
): WitnessRun {
  return runGate(config, command, scope, { ...options, audience: "review" });
}
