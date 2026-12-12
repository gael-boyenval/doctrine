import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parse as parseYaml } from "yaml";
import { loadAllPacks, loadPack } from "./packs.js";
export function manifestPath(cwd) {
    return join(cwd, "manifest.yaml");
}
/** Nearest directory at or above `start` that contains manifest.yaml. */
export function findManifestDir(start) {
    let dir = start;
    while (true) {
        if (existsSync(manifestPath(dir)))
            return dir;
        const parent = dirname(dir);
        if (parent === dir) {
            throw new Error(`No manifest.yaml in ${start} or parents`);
        }
        dir = parent;
    }
}
export function loadManifest(cwd) {
    const file = manifestPath(findManifestDir(cwd));
    const parsed = parseYaml(readFileSync(file, "utf8"));
    if (!parsed || typeof parsed !== "object") {
        throw new Error(`Invalid manifest.yaml in ${cwd}`);
    }
    return parsed;
}
function resolvePinnedPacks(pins) {
    const shipped = loadAllPacks();
    const byId = new Map(shipped.map((pack) => [pack.id, pack]));
    const resolved = [];
    for (const pin of pins) {
        const pack = byId.get(pin.id) ?? loadPack(pin.id);
        if (!pack) {
            throw new Error(`Unknown pack pin "${pin.id}" — not found in shipped packs`);
        }
        if (pin.version && pack.version && pin.version !== pack.version) {
            throw new Error(`Pack pin version mismatch for "${pin.id}": manifest wants ${pin.version}, shipped ${pack.version}`);
        }
        resolved.push(pack);
    }
    return resolved;
}
export function mergeConfig(cwd) {
    const root = findManifestDir(cwd);
    const manifest = loadManifest(root);
    const packPins = Array.isArray(manifest.packPins) ? manifest.packPins : [];
    const tierRoster = Array.isArray(manifest.tierRoster) ? manifest.tierRoster : [0];
    return {
        cwd: root,
        manifest,
        profile: typeof manifest.profile === "string" ? manifest.profile : "unknown",
        packPins,
        tierRoster,
        packs: resolvePinnedPacks(packPins),
        adapters: Array.isArray(manifest.adapters) ? manifest.adapters : [],
        paths: manifest.paths ?? {},
        layers: Array.isArray(manifest.layers) ? manifest.layers : [],
    };
}
/** Resolve depcruise config: donor file wins over manifest.layers builder. */
export function resolveDepcruiseConfig(config) {
    const ref = config.paths.depcruise_config;
    if (typeof ref === "string" && ref.trim()) {
        const path = join(config.cwd, ref);
        if (existsSync(path))
            return { kind: "file", path };
        throw new Error(`manifest.paths.depcruise_config not found: ${ref}`);
    }
    return { kind: "inline", config: buildDepcruiseConfig(config.layers) };
}
/** Cruise targets: scope --path overrides manifest.paths.scan_roots, else `.`. */
export function resolveDepcruiseTargets(config, scopePath) {
    if (scopePath?.trim()) {
        if (scopePath.includes("*")) {
            return [scopePath.split("*")[0].replace(/\/$/, "") || "."];
        }
        return [scopePath];
    }
    const roots = config.paths.scan_roots;
    if (Array.isArray(roots) && roots.length) {
        return roots.map((entry) => String(entry));
    }
    if (typeof roots === "string" && roots.trim()) {
        return roots.split(/\s+/).filter(Boolean);
    }
    return ["."];
}
/** Script path for path-policy census (manifest.paths.path_census or matching adapter). */
export function resolvePathCensusScript(config) {
    const direct = config.paths.path_census;
    if (typeof direct === "string" && direct.trim())
        return direct;
    const adapter = config.adapters.find((entry) => entry.parser === "parsers/path-census" ||
        entry.adapterId === "adapter.path-census" ||
        entry.ruleIds?.includes("path-policy"));
    return adapter?.script ?? null;
}
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function layerPathPattern(layerPath) {
    if (layerPath.startsWith("^"))
        return layerPath;
    return `^${escapeRegex(layerPath)}`;
}
function layerMayImport(layer) {
    return layer.may_import ?? layer.mayImport ?? [];
}
/** Build a single depcruise config from manifest.layers (Memory-style). */
export function buildDepcruiseConfig(layers) {
    const forbidden = [
        {
            name: "no-circular",
            comment: "Cycles break the layer table — mapped to dependency-graph",
            severity: "error",
            from: {},
            to: { circular: true },
        },
    ];
    for (const layer of layers) {
        if (!layer?.id || !layer.path)
            continue;
        const allowed = new Set([layer.id, ...layerMayImport(layer)]);
        const blocked = layers.filter((other) => other?.id && other.path && !allowed.has(other.id));
        if (!blocked.length)
            continue;
        forbidden.push({
            name: `path-policy--${layer.id}`,
            comment: layer.purpose ?? `layer ${layer.id} may not import ${blocked.map((item) => item.id).join(", ")}`,
            severity: "error",
            from: { path: layerPathPattern(layer.path) },
            to: { path: blocked.map((item) => layerPathPattern(item.path)).join("|") },
        });
    }
    return {
        forbidden,
        options: {
            doNotFollow: { path: "node_modules" },
            exclude: { path: "node_modules" },
        },
    };
}
