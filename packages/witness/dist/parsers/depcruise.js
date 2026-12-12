import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertL2Complete } from "../legacy.js";
const IMPLEMENTED = "parsers/depcruise";
function asSeverity(value, fallback) {
    return value === "warn" || value === "info" || value === "error" ? value : fallback;
}
function ruleForName(pack, name, type) {
    const lower = name.toLowerCase();
    if (pack.id === "layer-import-direction") {
        if (lower.startsWith("path-policy") ||
            type === "cycle" ||
            lower === "no-circular" ||
            lower.startsWith("layer-import")) {
            return { rule: requireRule(pack, "INV-layer-imports"), section: "layer-imports" };
        }
    }
    if (lower === "kit-foreign-use" || lower.startsWith("kit-foreign-use")) {
        return { rule: requireRule(pack, "kit-foreign-use"), section: "kit-foreign-use" };
    }
    if (lower.startsWith("path-policy") || lower.includes("not-to-layer")) {
        return { rule: requireRule(pack, "path-policy"), section: "path-policy" };
    }
    if (type === "cycle" || lower === "no-circular" || lower.startsWith("dependency-graph")) {
        return { rule: requireRule(pack, "dependency-graph"), section: "dependency-graph" };
    }
    return { rule: requireRule(pack, "dependency-graph"), section: "dependency-graph" };
}
function requireRule(pack, ruleId) {
    return (pack.rules.find((entry) => entry.ruleId === ruleId) ?? {
        ruleId,
        claim: ruleId,
        why: `Pack ${pack.id} rule ${ruleId}.`,
        smell: "depcruise reported a violation.",
        howToFix: `Re-run witness gate --rule ${ruleId} --section ${ruleId} after fixing the edge.`,
        trace: `witness gate --rule ${ruleId} --section ${ruleId}`,
        tier: pack.tierDefault ?? 0,
        severity: "error",
        sources: ["depcruise"],
    });
}
function collectViolations(json) {
    const fromSummary = json.summary?.violations;
    if (Array.isArray(fromSummary))
        return fromSummary;
    const fromModules = [];
    for (const mod of json.modules ?? []) {
        for (const dep of mod.dependencies ?? []) {
            for (const rule of dep.rules ?? []) {
                fromModules.push({
                    type: dep.circular ? "cycle" : "dependency",
                    from: mod.source,
                    to: dep.resolved,
                    rule: { name: rule.name, severity: rule.severity },
                });
            }
        }
    }
    return fromModules;
}
function scopedTrace(ruleId, section, file) {
    const pathFlag = file ? ` --path ${file}` : "";
    return `witness gate --rule ${ruleId} --section ${section}${pathFlag}`;
}
function smellFor(violation) {
    const from = violation.from ?? "(unknown)";
    const to = violation.to ?? "(unknown)";
    if (violation.type === "cycle" || violation.cycle?.length) {
        const cycle = violation.cycle?.length
            ? violation.cycle
                .map((entry) => (typeof entry === "string" ? entry : (entry.name ?? "(unknown)")))
                .join(" → ")
            : `${from} → ${to}`;
        return `Cycle: ${cycle}`;
    }
    const ruleName = violation.rule?.name ? ` (${violation.rule.name})` : "";
    return `${from} → ${to}${ruleName}`;
}
export function parseDepcruiseJson(raw, opts) {
    if (raw == null || typeof raw !== "object") {
        throw new Error("invalid depcruise JSON");
    }
    const json = raw;
    const findings = [];
    for (const violation of collectViolations(json)) {
        const name = violation.rule?.name ?? "";
        const { rule, section } = ruleForName(opts.pack, name, violation.type);
        if (opts.section && opts.section !== section)
            continue;
        if (opts.scope?.rule && opts.scope.rule !== rule.ruleId)
            continue;
        if (opts.scope?.section && opts.scope.section !== section)
            continue;
        const from = violation.from;
        const to = violation.to;
        const finding = {
            ruleId: rule.ruleId,
            claim: rule.claim ?? rule.ruleId,
            why: rule.why ?? `Rule ${rule.ruleId} is listed in pack ${opts.pack.id}.`,
            smell: smellFor(violation),
            howToFix: rule.howToFix ??
                "Break the forbidden edge or update manifest.layers, then re-run the scoped gate.",
            trace: scopedTrace(rule.ruleId, section, from),
            tier: rule.tier ?? opts.pack.tierDefault ?? 0,
            severity: asSeverity(violation.rule?.severity, rule.severity ?? "error"),
            sources: ["depcruise", from, to].filter((item) => Boolean(item)),
            packId: opts.pack.id,
            adapterId: IMPLEMENTED,
            section,
        };
        if (rule.whyUri)
            finding.whyUri = rule.whyUri;
        if (from)
            finding.location = { file: from };
        assertL2Complete(finding);
        findings.push(finding);
    }
    return findings;
}
function resolveDepcruiseCli(cwd) {
    const candidates = [
        () => createRequire(join(cwd, "package.json")).resolve("dependency-cruiser/bin/dependency-cruise.js"),
        () => createRequire(import.meta.url).resolve("dependency-cruiser/bin/dependency-cruise.js"),
    ];
    for (const resolve of candidates) {
        try {
            const resolved = resolve();
            if (resolved && existsSync(resolved))
                return resolved;
        }
        catch {
            // try next
        }
    }
    const localBin = join(cwd, "node_modules", ".bin", "depcruise");
    return existsSync(localBin) ? localBin : null;
}
/** One strict depcruise invocation. Tests inject JSON instead of calling this. */
export function runDepcruise(opts) {
    const cli = resolveDepcruiseCli(opts.cwd);
    if (!cli) {
        throw new Error("dependency-cruiser is not installed — install it or inject parsed JSON (tests use fixtures)");
    }
    const targets = opts.targets.length ? opts.targets : ["."];
    let configPath = "";
    let tempDir = null;
    if (opts.configResolved.kind === "file") {
        configPath = opts.configResolved.path;
    }
    else {
        tempDir = mkdtempSync(join(tmpdir(), "witness-depcruise-"));
        configPath = join(tempDir, "depcruise.config.cjs");
        writeFileSync(configPath, `module.exports = ${JSON.stringify(opts.configResolved.config, null, 2)};\n`);
    }
    try {
        const argv = cli.endsWith(".js")
            ? [cli, "--output-type", "json", "--config", configPath, ...targets]
            : ["--output-type", "json", "--config", configPath, ...targets];
        const file = cli.endsWith(".js") ? process.execPath : cli;
        const stdout = execFileSync(file, argv, {
            cwd: opts.cwd,
            encoding: "utf8",
            maxBuffer: 32 * 1024 * 1024,
        });
        return JSON.parse(stdout);
    }
    catch (error) {
        const err = error;
        if (typeof err.stdout === "string" && err.stdout.trim()) {
            return JSON.parse(err.stdout);
        }
        throw error instanceof Error ? error : new Error(String(error));
    }
    finally {
        if (tempDir)
            rmSync(tempDir, { recursive: true, force: true });
    }
}
