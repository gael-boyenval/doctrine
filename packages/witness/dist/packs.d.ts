import type { PackDefinition } from "./types.js";
export declare function resolvePacksDir(): string;
export declare function loadPack(id: string, packsDir?: string): PackDefinition | null;
export declare function loadAllPacks(packsDir?: string): PackDefinition[];
export declare function findRuleInPacks(ruleId: string, packs: PackDefinition[]): {
    pack: PackDefinition;
    rule: PackDefinition["rules"][number];
} | null;
