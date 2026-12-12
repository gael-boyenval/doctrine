/** Canonical L4 pointer for a manifest invariant id. */
export function manifestWhyUri(invariantId) {
    return `manifest:invariants/${invariantId}`;
}
/** Parse `enforced_by` pins (`rule:pack/id`, `pack:id`, `test:path`). */
export function parseEnforcedBy(pin) {
    if (!pin || typeof pin !== "string")
        return null;
    const trimmed = pin.trim();
    if (trimmed.startsWith("rule:")) {
        const body = trimmed.slice("rule:".length);
        const slash = body.indexOf("/");
        if (slash <= 0)
            return null;
        return { kind: "rule", pack: body.slice(0, slash), rule: body.slice(slash + 1) };
    }
    if (trimmed.startsWith("pack:")) {
        const pack = trimmed.slice("pack:".length).trim();
        return pack ? { kind: "pack", pack } : null;
    }
    if (trimmed.startsWith("test:")) {
        const path = trimmed.slice("test:".length).trim();
        return path ? { kind: "test", path } : null;
    }
    return null;
}
/** Map legacy `test:…` pins to canonical `rule:pack/id` at emit time. */
export function canonicalEnforcedBy(pin, mappings = DEFAULT_TEST_PIN_MAPPINGS) {
    const parsed = parseEnforcedBy(pin);
    if (!parsed)
        return pin;
    if (parsed.kind === "rule" || parsed.kind === "pack")
        return pin;
    return mappings[parsed.path] ?? pin;
}
/** Memory pilot — parallel-run phase aliases until root manifest pins land. */
export const DEFAULT_TEST_PIN_MAPPINGS = {
    "tests/architecture/manifest.arch.test.ts": "rule:layer-import-direction/INV-layer-imports",
    "tests/invariants/bank-scope.invariant.test.ts": "rule:layer-import-direction/INV-bank-scope",
    "tests/invariants/lazy-provider-imports.invariant.test.ts": "rule:layer-import-direction/INV-heavy-deps-load-lazily",
};
export function invariantForRule(manifest, ruleId) {
    const invariants = manifest?.invariants;
    if (!invariants?.length)
        return undefined;
    return invariants.find((entry) => entry.id === ruleId);
}
export function invariantForWhyUri(manifest, whyUri) {
    if (!whyUri?.startsWith("manifest:invariants/"))
        return undefined;
    const id = whyUri.slice("manifest:invariants/".length);
    return invariantForRule(manifest, id);
}
/** Attach manifest `whyUri` and invariant-backed `why` on emitted findings. */
export function enrichFindingsWithManifest(findings, manifest) {
    if (!manifest?.invariants?.length)
        return findings;
    return findings.map((finding) => {
        const invariant = invariantForRule(manifest, finding.ruleId) ?? invariantForWhyUri(manifest, finding.whyUri);
        if (!invariant)
            return finding;
        const enriched = { ...finding };
        if (!enriched.whyUri)
            enriched.whyUri = manifestWhyUri(invariant.id);
        if (!enriched.why.trim() && invariant.statement) {
            enriched.why = invariant.statement;
        }
        return enriched;
    });
}
/** List invariants whose `enforced_by` still uses legacy `test:` pins. */
export function legacyTestPins(manifest) {
    if (!manifest?.invariants?.length)
        return [];
    return manifest.invariants
        .filter((entry) => entry.enforced_by?.startsWith("test:"))
        .map((entry) => ({ id: entry.id, enforced_by: entry.enforced_by }));
}
