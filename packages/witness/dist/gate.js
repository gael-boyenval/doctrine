import { resolveDepcruiseConfig, resolveDepcruiseTargets, resolvePathCensusScript, } from "./merge-config.js";
import { loadAllPacks, loadPack } from "./packs.js";
import { CUSTOM_ADAPTER_PARSER, findManifestAdapter, parseCustomAdapterJson, runCustomAdapter, } from "./parsers/custom-adapter.js";
import { parseDepcruiseJson, runDepcruise } from "./parsers/depcruise.js";
import { parsePathCensusJson, PATH_CENSUS_PARSER, runPathCensus } from "./parsers/path-census.js";
import { enrichFindingsWithManifest } from "./manifest-invariants.js";
import { buildWitnessRun } from "./render.js";
export const GATE_STUB_MESSAGE = "no parsers yet";
const UNIMPLEMENTED_PARSERS = new Set([
    "parsers/knip",
    "parsers/vitest",
    "parsers/rev-dep",
]);
const DEPCRUISE_PARSER = "parsers/depcruise";
const KIT_FOREIGN_COMPOSITE = "kit-foreign-use";
export class ParserNotImplementedError extends Error {
    parserId;
    constructor(parserId) {
        super(`parser not implemented: ${parserId}`);
        this.parserId = parserId;
        this.name = "ParserNotImplementedError";
    }
}
export class CompositeNotImplementedError extends Error {
    compositeId;
    constructor(compositeId) {
        super(`composite not implemented: ${compositeId}`);
        this.compositeId = compositeId;
        this.name = "CompositeNotImplementedError";
    }
}
const IMPLEMENTED_PARSERS = new Set([DEPCRUISE_PARSER, PATH_CENSUS_PARSER, CUSTOM_ADAPTER_PARSER]);
export function runGateStub(config, command, scope = {}) {
    return buildWitnessRun({
        witness: scope.pack ?? "orchestrator",
        command,
        profile: config.profile,
        status: "pass",
        findings: [],
        scope,
    });
}
function packsForScope(config, scope) {
    if (scope.pack) {
        const pinned = config.packs.find((pack) => pack.id === scope.pack);
        if (pinned)
            return [pinned];
        const loaded = loadPack(scope.pack);
        if (!loaded)
            throw new Error(`Unknown pack "${scope.pack}"`);
        return [loaded];
    }
    return config.packs.length ? config.packs : loadAllPacks();
}
function resolveWork(config, scope) {
    const packs = packsForScope(config, scope);
    const items = [];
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
                    const matches = rule.ruleId === sectionId ||
                        (rule.parser && rule.parser === binding.parser) ||
                        (rule.adapterId && rule.adapterId === binding.adapterId) ||
                        (rule.composite && rule.composite === binding.composite);
                    if (!matches)
                        continue;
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
function explicitlyRequested(scope) {
    return Boolean(scope.section || scope.rule);
}
function usesDepcruise(binding) {
    return binding.parser === DEPCRUISE_PARSER;
}
function usesPathCensus(binding) {
    return binding.parser === PATH_CENSUS_PARSER;
}
function usesCustomAdapter(binding) {
    return binding.parser === CUSTOM_ADAPTER_PARSER;
}
function pathMatches(file, pattern) {
    if (!pattern.includes("*"))
        return file.includes(pattern);
    const prefix = pattern.split("*")[0].replace(/\/$/, "");
    return file.startsWith(prefix);
}
function filterByPath(findings, path) {
    return findings.filter((finding) => {
        if (finding.location?.file && pathMatches(finding.location.file, path))
            return true;
        return finding.sources.some((source) => pathMatches(source, path));
    });
}
function isReviewOnlyWarn(item, finding) {
    if (finding.severity !== "warn")
        return false;
    if (item?.binding.reviewOnly)
        return true;
    return finding.ruleId === KIT_FOREIGN_COMPOSITE || finding.section === KIT_FOREIGN_COMPOSITE;
}
function gateStatus(findings, packs, work) {
    const bySection = new Map(work.map((item) => [item.sectionId, item]));
    const gateFindings = findings.filter((f) => !isReviewOnlyWarn(bySection.get(f.section ?? f.ruleId), f));
    return statusFor(gateFindings, packs);
}
function statusFor(findings, packs) {
    const failOnWarn = packs.some((pack) => pack.failOnWarn);
    if (findings.some((finding) => finding.severity === "error"))
        return "fail";
    if (failOnWarn && findings.some((finding) => finding.severity === "warn"))
        return "fail";
    return "pass";
}
function allowedTiers(config, scope) {
    const roster = config.tierRoster.length ? config.tierRoster : [0];
    const cap = scope.tierMax;
    return new Set(roster.filter((tier) => cap == null || tier <= cap));
}
function runDepcruiseSection(config, scope, items, options) {
    if (!items.length)
        return [];
    const pack = items[0].pack;
    const json = options.depcruiseJson ??
        runDepcruise({
            cwd: config.cwd,
            targets: resolveDepcruiseTargets(config, scope.path),
            configResolved: resolveDepcruiseConfig(config),
        });
    const requestedSections = new Set(items.map((item) => item.sectionId));
    const parsed = parseDepcruiseJson(json, { pack, scope: { ...scope, section: undefined, rule: undefined } });
    let findings = parsed.filter((finding) => finding.section && requestedSections.has(finding.section));
    if (scope.rule)
        findings = findings.filter((finding) => finding.ruleId === scope.rule);
    return findings;
}
function runPathCensusSection(config, scope, items, options) {
    if (!items.length)
        return [];
    const script = resolvePathCensusScript(config);
    if (!script) {
        throw new Error("manifest.paths.path_census (or adapter.path-census) required for path-policy");
    }
    const pack = items[0].pack;
    const json = options.pathCensusJson ??
        runPathCensus({
            cwd: config.cwd,
            script,
            path: scope.path,
        });
    const requestedSections = new Set(items.map((item) => item.sectionId));
    const parsed = parsePathCensusJson(json, { pack, scope: { ...scope, section: undefined, rule: undefined } });
    let findings = parsed.filter((finding) => finding.section && requestedSections.has(finding.section));
    if (scope.rule)
        findings = findings.filter((finding) => finding.ruleId === scope.rule);
    return findings;
}
function runCustomAdapterSections(config, scope, items, options) {
    if (!items.length)
        return [];
    const strict = config.manifest.doc_tracker_strict === true;
    const findings = [];
    const byAdapter = new Map();
    for (const item of items) {
        const adapterId = item.binding.adapterId;
        if (!adapterId) {
            throw new Error(`section "${item.sectionId}" uses custom-adapter but has no adapterId`);
        }
        const group = byAdapter.get(adapterId) ?? [];
        group.push(item);
        byAdapter.set(adapterId, group);
    }
    for (const [adapterId, group] of byAdapter) {
        const adapter = findManifestAdapter(config.adapters, adapterId);
        if (!adapter) {
            throw new Error(`manifest adapter not registered: ${adapterId}`);
        }
        const pack = group[0].pack;
        const json = options.adapterJson?.[adapterId] ??
            runCustomAdapter({
                cwd: config.cwd,
                adapter,
                path: scope.path,
                strict,
            });
        const requestedSections = new Set(group.map((item) => item.sectionId));
        for (const sectionId of requestedSections) {
            const parsed = parseCustomAdapterJson(json, {
                pack,
                adapter,
                section: sectionId,
                scope: { ...scope, section: undefined, rule: undefined },
            });
            findings.push(...parsed.filter((finding) => finding.section === sectionId));
        }
    }
    if (scope.rule)
        return findings.filter((finding) => finding.ruleId === scope.rule);
    return findings;
}
export function runGate(config, command, scope = {}, options = {}) {
    const audience = options.audience ?? "gate";
    const work = resolveWork(config, scope);
    if (work.length === 0) {
        return runGateStub(config, command, scope);
    }
    const depcruiseItems = work.filter((item) => usesDepcruise(item.binding));
    const censusItems = work.filter((item) => usesPathCensus(item.binding));
    const customItems = work.filter((item) => usesCustomAdapter(item.binding));
    const otherItems = work.filter((item) => !usesDepcruise(item.binding) &&
        !usesPathCensus(item.binding) &&
        !usesCustomAdapter(item.binding));
    const stale = [];
    for (const item of otherItems) {
        if (item.binding.parser && UNIMPLEMENTED_PARSERS.has(item.binding.parser)) {
            if (explicitlyRequested(scope)) {
                throw new ParserNotImplementedError(item.binding.parser);
            }
            stale.push(`section:${item.sectionId}`);
            continue;
        }
        if (item.binding.parser && !IMPLEMENTED_PARSERS.has(item.binding.parser)) {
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
    let findings = [];
    try {
        if (depcruiseItems.length) {
            findings.push(...runDepcruiseSection(config, scope, depcruiseItems, options));
        }
        if (censusItems.length) {
            findings.push(...runPathCensusSection(config, scope, censusItems, options));
        }
        if (customItems.length) {
            findings.push(...runCustomAdapterSections(config, scope, customItems, options));
        }
    }
    catch (error) {
        if (explicitlyRequested(scope))
            throw error;
        const message = error instanceof Error ? error.message : String(error);
        stale.push(`parser-error:${message}`);
    }
    if (scope.path)
        findings = filterByPath(findings, scope.path);
    findings = enrichFindingsWithManifest(findings, config.manifest);
    const tiers = allowedTiers(config, scope);
    const tierMax = scope.tierMax;
    if (!explicitlyRequested(scope)) {
        findings = findings.filter((finding) => tiers.has(finding.tier));
    }
    else if (tierMax != null) {
        findings = findings.filter((finding) => finding.tier <= tierMax);
    }
    const packs = [...new Set(work.map((item) => item.pack))];
    const status = audience === "gate" ? gateStatus(findings, packs, work) : statusFor(findings, packs);
    const bySection = new Map(work.map((item) => [item.sectionId, item]));
    const humanFindings = audience === "gate"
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
export function runCheck(config, command, scope = {}, options = {}) {
    return runGate(config, command, scope, { ...options, audience: "review" });
}
