import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
export function resolvePacksDir() {
    return join(dirname(fileURLToPath(import.meta.url)), "..", "packs");
}
export function loadPack(id, packsDir = resolvePacksDir()) {
    const file = join(packsDir, id, "pack.yaml");
    if (!existsSync(file))
        return null;
    const parsed = parseYaml(readFileSync(file, "utf8"));
    if (!parsed?.id || !Array.isArray(parsed.rules))
        return null;
    return parsed;
}
export function loadAllPacks(packsDir = resolvePacksDir()) {
    if (!existsSync(packsDir))
        return [];
    return readdirSync(packsDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => loadPack(entry.name, packsDir))
        .filter((pack) => pack != null);
}
export function findRuleInPacks(ruleId, packs) {
    for (const pack of packs) {
        const rule = pack.rules.find((entry) => entry.ruleId === ruleId);
        if (rule)
            return { pack, rule };
    }
    return null;
}
