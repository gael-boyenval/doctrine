import type { Finding, ManifestAdapter, PackDefinition, Scope } from "../types.js";
export declare const CUSTOM_ADAPTER_PARSER = "parsers/custom-adapter";
export interface ParseCustomAdapterOptions {
    pack: PackDefinition;
    adapter: ManifestAdapter;
    section: string;
    scope?: Scope;
}
export declare function parseCustomAdapterJson(raw: unknown, opts: ParseCustomAdapterOptions): Finding[];
export declare function findManifestAdapter(adapters: ManifestAdapter[], adapterId: string): ManifestAdapter | null;
/** Run a manifest-registered adapter script (`--json`, optional `--path` / `--strict`). */
export declare function runCustomAdapter(opts: {
    cwd: string;
    adapter: ManifestAdapter;
    path?: string;
    strict?: boolean;
}): unknown;
