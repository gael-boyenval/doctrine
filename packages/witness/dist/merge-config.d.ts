import type { DepcruiseConfig, Manifest, ManifestLayer, MergedConfig } from "./types.js";
export declare function manifestPath(cwd: string): string;
/** Nearest directory at or above `start` that contains manifest.yaml. */
export declare function findManifestDir(start: string): string;
export declare function loadManifest(cwd: string): Manifest;
export declare function mergeConfig(cwd: string): MergedConfig;
export type DepcruiseConfigSource = {
    kind: "file";
    path: string;
} | {
    kind: "inline";
    config: DepcruiseConfig;
};
/** Resolve depcruise config: donor file wins over manifest.layers builder. */
export declare function resolveDepcruiseConfig(config: MergedConfig): DepcruiseConfigSource;
/** Cruise targets: scope --path overrides manifest.paths.scan_roots, else `.`. */
export declare function resolveDepcruiseTargets(config: MergedConfig, scopePath?: string): string[];
/** Script path for path-policy census (manifest.paths.path_census or matching adapter). */
export declare function resolvePathCensusScript(config: MergedConfig): string | null;
/** Build a single depcruise config from manifest.layers (Memory-style). */
export declare function buildDepcruiseConfig(layers: ManifestLayer[]): DepcruiseConfig;
