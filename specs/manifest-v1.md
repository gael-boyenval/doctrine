# Manifest v1

L1 mount contract. Supersedes parallel authority files (e.g. generated `architecture.cjs` views).

Based on Memory space `manifest.yaml` shape, extended for witness.

## Top-level

```yaml
profile: murrmure-monorepo    # named stack/profile
packPins:
  - id: doc-sync
    version: 0.1.0
tierRoster: [0]               # tiers included in default gate
paths:                        # repo-specific mount points
  known_gaps_human: apps/docs/guide/known-gaps.md
  known_gaps_skill: packages/cli/skill-agent/reference/known-gaps.md
adapters: []                  # repo-local adapter registrations
```

## Inherited fields (Memory)

Retain from existing manifest shape — **do not drop on first mount**:

| Field | Purpose |
|-------|---------|
| `version` | manifest schema / repo contract version |
| `root` | repo root marker |
| `layers` | dependency layer definitions (depcruise input) |
| `restricted_modules` | import policy |
| `banned_dependencies` | dependency deny list |
| `domain_model` | noun / capability taxonomy |
| `externals` | external system bindings |
| `reference_implementation` | canonical pattern pointers |
| `backlog` | deferred invariant / debt registry |
| `superseded` | retired rule / path registry |
| `invariants` | registry with `enforced_by` (see below) |

Unknown profile-specific keys may live under `extensions: {}` until promoted to witness fields.

### `invariants[]` and `enforced_by`

```yaml
invariants:
  - id: INV-ARCH-01
    statement: "…"
    note: "…"
    enforced_by: rule:core-structure/path-policy   # canonical pin format
```

- **Canonical pin:** `rule:<pack>/<ruleId-or-section>` or `pack:<packId>`
- **Parallel-run phase:** legacy `test:<path>` accepted at parser boundary; mapped to `ruleId` at emit time
- **Gate cards** for manifest-backed rules MUST set `whyUri: manifest:invariants/<id>` and/or `ruleId: <id>` (e.g. `INV-ARCH-01`) so `explain` / `dossier` depth-2 pulls `statement` + `note` without grep

Do not fork Memory manifest; doctrine v1 is a superset.

## New fields

| Field | Purpose |
|-------|---------|
| `profile` | Selects pack profile slot (e.g. `murrmure-monorepo`, `postgres-hosted`) |
| `packPins[]` | `{ id, version }` pinned rule packs |
| `tierRoster` | Tiers run on default `witness gate` |
| `paths` | Named paths for adapters and composites |
| `adapters[]` | Repo-local witness registrations (see [adapter-interface.md](./adapter-interface.md)) |
| `doc_tracker_strict` | Optional bool; when true, `DOC-SYNC-TRACKER-REF` emits `error` not `warn` |
| `sections` | Optional map of section id → tier (Lueur 14-section census) |

### `adapters[]` semantics

- `adapters: []` — no stay-repo registrations yet (all rules promoted to packs).
- Populated — tier-1+ repo scripts not yet in doctrine packs (e.g. `MRMR-*`). Pack-pinned rules do **not** duplicate here.

## Section roster (Lueur donor)

When `sections` is present, `witness gate --section <id>` scopes to that census bundle:

| Section id | Tier | Pack |
|------------|------|------|
| `dependency-graph` | 0 | core-structure |
| `kit-foreign-use` | 0 | core-structure |
| `path-policy` | 0 | core-structure |
| `capability-door-oracles` | 0 | core-structure |
| `kit-product-nouns-content` | 0 | core-structure |
| `dead-production-surface` | 0 | core-structure |
| `capability-registry` | 0 | core-structure |
| `test-support-tier` | 0 | core-structure |
| `coverage` | 0 | core-structure |
| `duplication` | 0 | core-structure |
| `agent-tool-tests` | 1 | repo adapter |
| `agent-lib-tests` | 1 | repo adapter |
| `noun-schema` | 1 | repo adapter |
| `port-arms` | 1 | repo adapter |

Outside census but in Lueur check ladder: eslint, tsc, vitest unit/integration = tier 0 orchestrator parsers; `verify:product` + `verify:ephemeral` = tier 1; Playwright e2e = tier 2 (never default gate).

## Profile slots (G-workspace donor)

`profile-honesty` and `profile-slots` packs mount slot tables validated against `schemas/profile-slots/v1` (see repo inbox donor `profile-slots-schema.json`).

## Example: Murrmure L1 snippet

```yaml
profile: murrmure-monorepo
packPins:
  - id: doc-sync
    version: 0.1.0
  - id: hygiene
    version: 0.1.0
tierRoster: [0]
doc_tracker_strict: false   # true in CI → tracker drift is error
paths:
  known_gaps_human: apps/docs/guide/known-gaps.md
  known_gaps_skill: packages/cli/skill-agent/reference/known-gaps.md
  docs_root: apps/docs
  removal_manifest: studio-specs/current/clean-slate/removal-manifest.json
adapters:
  - adapterId: adapter.run-scratch-root
    script: scripts/check-run-scratch-paths.mjs
    tier: 1
    ruleIds: [MRMR-RUN-SCRATCH-ROOT]
  - adapterId: adapter.nested-call-return
    script: scripts/check-nested-call-return.mjs
    tier: 1
    ruleIds: [MRMR-STEP-NESTED-RETURN]
```

## Example: ai-kb desk L1 snippet

```yaml
profile: desk-corpus
packPins:
  - id: desk-placement
    version: 0.1.0
  - id: memory-routing
    version: 0.1.0
  - id: catalog-sync
    version: 0.1.0
  - id: router-orient
    version: 0.1.0
  - id: authority-mechanical
    version: 0.1.0
tierRoster: [0]
paths:
  notes_root: notes/
  catalog_file: projects.yaml
  decisions_glob: notes/decisions/*.md
  sessions_root: sessions/
  applied_root: applied/
adapters: []   # DESK-SCRIPT-SYNTAX stays local — see migration-playbook step 6
```

## Example: G-workspace L1 snippet

Three **separate** pack pins — `profile-honesty` is not an umbrella for the others:

```yaml
profile: postgres-hosted
packPins:
  - id: profile-honesty
    version: 0.1.0
  - id: profile-slots
    version: 0.1.0
  - id: journey-spine
    version: 0.1.0
tierRoster: [0]
paths:
  profiles_ts: apps/dreamToPrint/src/config/profiles.ts
  profile_negatives: scripts/_profile-honesty/negatives/
  journeys_root: e2e/journeys/
adapters:
  - adapterId: adapter.monorepo-affected-tier0
    parser: parsers/turbo
    tier: 1              # turbo affected — NOT in default tier-0 gate
    ruleIds: [GW-MONOREPO-AFFECTED]
```

## Authority

- Manifest is source of truth for mount configuration.
- Generated views (architecture diagrams, layer tables) are derived, read-only.
- Pack content lives in `@doctrine/witness`; manifest only pins and paths.
