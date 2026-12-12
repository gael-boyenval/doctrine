import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { assertL2Complete } from "../legacy.js";
export const PATH_CENSUS_PARSER = "parsers/path-census";
function asSeverity(value, fallback) {
    return value === "warn" || value === "info" || value === "error" ? value : fallback;
}
function requireRule(pack) {
    return (pack.rules.find((entry) => entry.ruleId === "path-policy") ?? {
        ruleId: "path-policy",
        claim: "path-policy",
        why: `Pack ${pack.id} path-policy rule.`,
        smell: "Path census reported a violation.",
        howToFix: "Fix the filename or directory role, then re-run the scoped gate.",
        trace: "witness gate --rule path-policy --section path-policy",
        tier: pack.tierDefault ?? 0,
        severity: "error",
        sources: ["path-census"],
    });
}
function collectDebts(raw) {
    if (Array.isArray(raw))
        return raw;
    if (raw && typeof raw === "object") {
        const record = raw;
        for (const key of ["findings", "debt", "violations"]) {
            const value = record[key];
            if (Array.isArray(value))
                return value;
        }
    }
    throw new Error("invalid path-census JSON — expected array or { findings | debt | violations }");
}
function scopedTrace(file) {
    const pathFlag = file ? ` --path ${file}` : "";
    return `witness gate --rule path-policy --section path-policy${pathFlag}`;
}
function smellFor(debt) {
    if (debt.message)
        return debt.message;
    const from = debt.from ?? "(unknown)";
    const to = debt.to ?? "(unknown)";
    const rule = debt.rule ? ` (${debt.rule})` : "";
    return `${from} → ${to}${rule}`;
}
export function parsePathCensusJson(raw, opts) {
    const rule = requireRule(opts.pack);
    const section = opts.section ?? "path-policy";
    const findings = [];
    for (const debt of collectDebts(raw)) {
        if (opts.scope?.section && opts.scope.section !== section)
            continue;
        if (opts.scope?.rule && opts.scope.rule !== rule.ruleId)
            continue;
        const from = debt.from;
        const finding = {
            ruleId: rule.ruleId,
            claim: rule.claim ?? rule.ruleId,
            why: rule.why ?? `Rule ${rule.ruleId} is listed in pack ${opts.pack.id}.`,
            smell: smellFor(debt),
            howToFix: rule.howToFix ??
                "Rename or relocate the path to match filename/role policy, then re-run the scoped gate.",
            trace: scopedTrace(from),
            tier: rule.tier ?? opts.pack.tierDefault ?? 0,
            severity: asSeverity(debt.severity, rule.severity ?? "error"),
            sources: ["path-census", from, debt.to, debt.rule].filter((item) => Boolean(item)),
            packId: opts.pack.id,
            adapterId: PATH_CENSUS_PARSER,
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
/** Invoke donor path-census script with `--json`. Tests inject JSON instead. */
export function runPathCensus(opts) {
    const scriptPath = join(opts.cwd, opts.script);
    if (!existsSync(scriptPath)) {
        throw new Error(`path-census script not found: ${opts.script}`);
    }
    const args = [scriptPath, "--json"];
    if (opts.path)
        args.push("--path", opts.path);
    const stdout = execFileSync(process.execPath, args, {
        cwd: opts.cwd,
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
    });
    return JSON.parse(stdout);
}
