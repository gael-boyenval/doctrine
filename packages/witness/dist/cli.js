#!/usr/bin/env node
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { explainRule, formatExplainHuman, formatRulesList } from "./explain.js";
import { CompositeNotImplementedError, ParserNotImplementedError, runCheck, runGate, } from "./gate.js";
import { mergeConfig } from "./merge-config.js";
import { buildOrient, formatOrientHuman } from "./orient.js";
import { loadPack } from "./packs.js";
import { renderHumanCards } from "./render.js";
const USAGE = `witness — doctrine check surfaces (slice 3)

  witness orient [--json <path>]
  witness explain <ruleId>
  witness rules --pack <id>
  witness pack <id> --list
  witness dossier <ruleId> [--path <glob>]
  witness gate [scope flags] [--json <path>]
  witness check [scope flags] [--json <path>]

Scope flags: --pack --rule --path --section --since --tier-max
`;
const VALUE_FLAGS = new Set(["json", "pack", "rule", "path", "section", "since", "tier-max"]);
function parseArgv(argv) {
    const flags = {};
    const positional = [];
    let command = "";
    for (let i = 0; i < argv.length; i++) {
        const token = argv[i];
        if (token === "--help" || token === "-h") {
            flags.help = true;
            continue;
        }
        if (token.startsWith("--")) {
            const name = token.slice(2);
            if (VALUE_FLAGS.has(name)) {
                const next = argv[i + 1];
                if (!next || next.startsWith("--")) {
                    flags[name] = true;
                }
                else {
                    flags[name] = next;
                    i++;
                }
            }
            else {
                flags[name] = true;
            }
            continue;
        }
        if (!command) {
            command = token;
            continue;
        }
        positional.push(token);
    }
    return { command, positional, flags };
}
function flagString(flags, name) {
    const value = flags[name];
    return typeof value === "string" ? value : undefined;
}
function requireJsonPath(flags) {
    if (flags.json === true) {
        throw new Error("--json requires a file path (e.g. --json /tmp/out.json)");
    }
    return flagString(flags, "json");
}
function gateExitCode(status) {
    if (status === "fail")
        return 1;
    if (status === "error")
        return 2;
    return 0;
}
function writeJson(path, data) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
}
function joinRuleId(positional) {
    return positional.join(" ").trim();
}
function scopeFromFlags(flags) {
    const scope = {};
    const pack = flagString(flags, "pack");
    const rule = flagString(flags, "rule");
    const path = flagString(flags, "path");
    const section = flagString(flags, "section");
    const since = flagString(flags, "since");
    const tierMax = flagString(flags, "tier-max");
    if (pack)
        scope.pack = pack;
    if (rule)
        scope.rule = rule;
    if (path)
        scope.path = path;
    if (section)
        scope.section = section;
    if (since)
        scope.since = since;
    if (tierMax) {
        const n = Number(tierMax);
        if (!Number.isFinite(n))
            throw new Error(`invalid --tier-max: ${tierMax}`);
        scope.tierMax = n;
    }
    return scope;
}
function loadConfig() {
    return mergeConfig(process.cwd());
}
function runOrient(flags) {
    const config = loadConfig();
    const orient = buildOrient(config);
    process.stdout.write(`${formatOrientHuman(orient)}\n`);
    const jsonPath = requireJsonPath(flags);
    if (jsonPath)
        writeJson(jsonPath, orient);
    return 0;
}
function runExplain(positional, flags, dossier = false) {
    const ruleId = joinRuleId(positional);
    if (!ruleId) {
        process.stderr.write(dossier ? "usage: witness dossier <ruleId> [--path <glob>]\n" : "usage: witness explain <ruleId>\n");
        return 1;
    }
    const config = loadConfig();
    const result = explainRule(ruleId, {
        manifest: config.manifest,
        packs: config.packs.length ? config.packs : undefined,
        path: dossier ? flagString(flags, "path") : undefined,
    });
    process.stdout.write(`${formatExplainHuman(result)}\n`);
    return 0;
}
function runRules(positional, flags) {
    const packId = flagString(flags, "pack") ?? positional[0];
    if (!packId) {
        process.stderr.write("usage: witness rules --pack <id>\n");
        return 1;
    }
    const pack = loadPack(packId);
    if (!pack) {
        process.stderr.write(`Unknown pack "${packId}"\n`);
        return 1;
    }
    process.stdout.write(`${formatRulesList(pack)}\n`);
    return 0;
}
function runPack(positional, flags) {
    const packId = positional[0];
    if (!packId || !flags.list) {
        process.stderr.write("usage: witness pack <id> --list\n");
        return 1;
    }
    return runRules([], { pack: packId });
}
function runGateOrCheck(argv, flags, audience) {
    const config = loadConfig();
    const command = ["witness", ...argv].join(" ");
    const scope = scopeFromFlags(flags);
    const run = audience === "review" ? runCheck(config, command, scope) : runGate(config, command, scope);
    const label = audience === "review" ? "check" : "gate";
    process.stderr.write(`${label}: ${run.status}\n`);
    const { text } = renderHumanCards(run.session?.humanFindings ?? run.findings);
    if (text)
        process.stderr.write(`${text}\n`);
    const jsonPath = requireJsonPath(flags);
    if (jsonPath)
        writeJson(jsonPath, run);
    return gateExitCode(run.status);
}
export function main(argv = process.argv.slice(2)) {
    if (argv[0] === "--")
        argv = argv.slice(1);
    const { command, positional, flags } = parseArgv(argv);
    if (flags.help || !command) {
        process.stdout.write(USAGE);
        return flags.help || !command ? 0 : 1;
    }
    try {
        switch (command) {
            case "orient":
                return runOrient(flags);
            case "explain":
                return runExplain(positional, flags);
            case "dossier":
                return runExplain(positional, flags, true);
            case "rules":
                return runRules(positional, flags);
            case "pack":
                return runPack(positional, flags);
            case "gate":
                return runGateOrCheck(argv, flags, "gate");
            case "check":
                return runGateOrCheck(argv, flags, "review");
            default:
                process.stderr.write(`unknown command: ${command}\n${USAGE}`);
                return 1;
        }
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        process.stderr.write(`${message}\n`);
        if (error instanceof ParserNotImplementedError || error instanceof CompositeNotImplementedError) {
            return 2;
        }
        return 1;
    }
}
function invokedAsCli() {
    const entry = process.argv[1];
    if (!entry)
        return false;
    try {
        return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(entry);
    }
    catch {
        return false;
    }
}
if (invokedAsCli()) {
    process.exit(main());
}
