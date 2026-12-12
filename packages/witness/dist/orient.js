import { EXPLAIN_KINDS, SCOPE_FLAGS } from "./types.js";
export function buildOrient(config) {
    const checks = [];
    for (const pack of config.packs) {
        for (const rule of pack.rules) {
            checks.push({
                id: rule.ruleId,
                pack: pack.id,
                tier: rule.tier ?? pack.tierDefault ?? 0,
                label: rule.claim ?? rule.ruleId,
            });
        }
    }
    for (const adapter of config.adapters) {
        const ruleIds = adapter.ruleIds ?? [adapter.adapterId];
        for (const id of ruleIds) {
            checks.push({
                id,
                pack: adapter.pack ?? null,
                adapter: adapter.adapterId,
                tier: adapter.tier,
            });
        }
    }
    return {
        profile: config.profile,
        packPins: config.packPins.map((pin) => pin.id),
        tierRoster: config.tierRoster,
        explainKinds: EXPLAIN_KINDS,
        scopeFlags: [...SCOPE_FLAGS],
        packs: config.packs.map((pack) => ({
            id: pack.id,
            version: pack.version,
            ruleIds: pack.rules.map((rule) => rule.ruleId),
        })),
        checks,
    };
}
export function formatOrientHuman(orient) {
    const lines = [
        `profile: ${orient.profile}`,
        `packPins: ${orient.packPins.join(", ") || "(none)"}`,
        `tierRoster: [${orient.tierRoster.join(", ")}]`,
        `explainKinds: ${orient.explainKinds.join(", ")}`,
        "",
        "packs:",
    ];
    for (const pack of orient.packs) {
        lines.push(`  ${pack.id}@${pack.version}`);
        for (const ruleId of pack.ruleIds) {
            lines.push(`    ${ruleId}`);
        }
    }
    lines.push("", "checks:");
    for (const check of orient.checks) {
        const pack = check.pack != null ? ` pack=${check.pack}` : "";
        const adapter = check.adapter ? ` adapter=${check.adapter}` : "";
        lines.push(`  ${check.id}  tier=${check.tier}${pack}${adapter}`);
    }
    return lines.join("\n");
}
