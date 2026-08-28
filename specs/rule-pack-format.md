# Rule pack format

Versioned bundle of rules, adapter references, and composite evaluators.

## Pack identity

```yaml
id: doc-sync
version: 0.1.0
description: Human/skill/doc surface parity
tierDefault: 0
dependsOn: []          # pack ids that must gate-clean first
failOnWarn: false
```

## Anatomy

```
packs/<id>/
  pack.yaml           # metadata + rule registry
  rules/
    <ruleId>.yaml     # optional static rule metadata (claim, why)
  composites.yaml     # pack-level when/allOf rules
```

## Rule entry

```yaml
rules:
  - ruleId: DOC-SYNC-KNOWN-GAPS
    adapterId: adapter.two-file-body-parity
    tier: 0
    severity: error
    claim: Known-gaps human doc and skill reference stay byte-identical
    manifestPaths: [known_gaps_human, known_gaps_skill]

  - ruleId: DE-1.2 / second-dialect
    tier: 0
    severity: error
    claim: Single postgresql dialect across ledger
    whyUri: recipe:DE-R14
    manifestPaths: [profile_negatives]

  - ruleId: TJ-3.3 / journey-shape
    tier: 0
    severity: error
    claim: Journey spec shape matches spine contract
    whyUri: recipe:TJ-R15
    manifestPaths: [journeys_root]
```

## Composite rules (`when`)

Composite rules evaluate normalized findings from one or more adapters:

```yaml
composites:
  - ruleId: DOC-SYNC-HUMAN-SKILL-LOCK
    tier: 0
    severity: error
    when:
      adapterFail: adapter.two-file-body-parity
      paths: [known_gaps_human, known_gaps_skill]
    claim: Known-gaps lock between human guide and agent skill
    howToFix: Sync bodies via paired edit; re-run witness --rule DOC-SYNC-KNOWN-GAPS

  - ruleId: DOC-SYNC-NORMATIVE-DRIFT
    tier: 0
    severity: error
    when:
      allOf:
        - adapterFail: adapter.tracker-path-refs
        - manifestField: paths.doc_surfaces
    claim: Doc tracker references must match declared doc surfaces
    # blocked until manifest.paths.doc_surfaces[] lands — see VALIDATION open items
```

## Pilot packs v0

| Pack | Donor | Tier | Notes |
|------|-------|------|-------|
| `core-structure` | Lueur | 0 | depcruise, knip, rev-dep, path policy, capability oracles |
| `layer-import-direction` | Memory | 0 | manifest.layers import direction; tier-1 invariant adapters |
| `doc-sync` | Murrmure | 0 | two-file parity, tracker refs, FDK fence |
| `hygiene` | Murrmure | 0 | clean-state, removal matrix |
| `profile-honesty` | G-workspace | 0 | slot table + journey negatives |
| `profile-slots` | G-workspace | 0 | mount schema for `PROFILE_SLOTS` |
| `journey-spine` | G-workspace | 0 | monorepo journey invariants |
| `desk-placement` | ai-kb | 0 | canon/sessions routing |
| `memory-routing` | ai-kb | 0 | memory hub path oracle |
| `catalog-sync` | ai-kb | 0 | catalog ↔ repo sync |
| `authority-mechanical` | ai-kb | 0 | decision-record validators (shared with doc-sync emitter) |
| `router-orient` | ai-kb | 0 | cold-start orient cards |
| `bot-space-tier0` | Ombre | 0 | migration chain, project-root marker, config-sync |
| `bot-extract-contract` | Ombre | 1 | extract eval contract; cards must include `contrast.expected` vs `contrast.actual` |

### `core-structure` section bindings (pilot #1 prerequisite)

`packs/core-structure/pack.yaml` maps each manifest section id → `{ parser | adapterId | composite }`:

| Section id | Binding | Gate vs review |
|------------|---------|----------------|
| `dependency-graph` | `parsers/depcruise` | gate |
| `kit-foreign-use` | composite + depcruise | **review-only warns** (gate clean; review surfaces) |
| `path-policy` | `parsers/depcruise` + path rules | gate |
| `capability-door-oracles` | composite SN-2.9 | gate |
| `kit-product-nouns-content` | composite | gate |
| `dead-production-surface` | `parsers/knip` | gate |
| `capability-registry` | composite (manifest taxonomy knobs) | gate |
| `test-support-tier` | composite | gate |
| `coverage` | `parsers/vitest` artifact | gate |
| `duplication` | `parsers/rev-dep` | **warn threshold on gate; fail on review** |

Tier-1 repo adapters (`agent-tool-tests`, `agent-lib-tests`, `noun-schema`, `port-arms`) register via manifest `adapters[]`, not in this pack.

**Post-pilot (v0.1 unassigned):** router-level gates `router-load-path`, `decision-index-required`, `concern-separation` — future pack or `manifest.invariants[]`.

Repo-specific rules (`MRMR-*`) stay inline until hub semantics generalize; register via manifest `adapters[]`.

## Rule ID namespaces

Pack-prefixed `ruleId` values are manifest-stable. Scoped `gate --rule` uses these prefixes:

| Pack | Prefix | Example |
|------|--------|---------|
| `doc-sync` | `DOC-SYNC-*` | `DOC-SYNC-KNOWN-GAPS` |
| `hygiene` | `HYGIENE-*` | `HYGIENE-CLEAN-STATE-*` |
| `bot-extract-contract` | `BOT-EXTRACT-*` | `BOT-EXTRACT-TAG-PICTURE` |
| `bot-space-tier0` | `BOT-MIGRATION-*`, `BOT-ROOT-*`, `BOT-CONFIG-*` | `BOT-CONFIG-SYNC` |
| `profile-honesty` | criterion id | `DE-1.2 / second-dialect` |
| `journey-spine` | `TJ-*` | `TJ-3.3 / journey-shape` |
| `profile-slots` | `DE-R14` slot rules | `DE-R14 / profile-slot` |
| `authority-mechanical` | `DESK-PD-*`, `DESK-DWL-*`, `DESK-AUTHORITY-FIXTURE` | `DESK-PD-INDEX` |
| `desk-placement` | `DESK-PLACE-*` | `DESK-PLACE-CANON` |
| `memory-routing` | `DESK-ROUTE-*` | `DESK-ROUTE-HUB` |
| `layer-import-direction` | `INV-*`, `MEM-*` | `INV-layer-imports` |
| `catalog-sync` | `DESK-CAT-*` | `DESK-CAT-PROJECTS` |
| `router-orient` | `DESK-ORIENT-*` | `DESK-ORIENT-SESSIONS` |
| murrmure inline | `MRMR-*` | `MRMR-RUN-SCRATCH-ROOT` |

### `authority-mechanical` vs `doc-sync` (zero overlap)

| Surface | Pack | ruleId prefix | Validates |
|---------|------|---------------|-----------|
| Decision records / PDR index | `authority-mechanical` | `DESK-PD-*`, `DESK-DWL-*` | `notes/decisions/`, download fixtures |
| Doc tracker / normative refs | `doc-sync` | `DOC-SYNC-*` | apps/docs tracker paths |

Shared **card emitter** only — not shared rules. `DOC-SYNC-TRACKER-REF` ≠ `DESK-PD-INDEX`.

### Stay-local (not witness scope)

| ruleId | Handling |
|--------|----------|
| `DESK-SCRIPT-SYNTAX` | stay-local `node --check` on desk scripts; optional fold into `desk-placement` adapter later |

## Pack pins

Repos pin packs in manifest:

```yaml
packPins:
  - id: doc-sync
    version: 0.1.0
  - id: hygiene
    version: 0.1.0
```

Pin resolution: exact minor for v0; semver range allowed from v1.

## Self-test contract

Each pack ships negatives under `packs/<id>/negatives/` or repo `scripts/_<pack>/negatives/*.bad.json`. Negatives must produce exactly one finding per probe with frozen `ruleId`.
