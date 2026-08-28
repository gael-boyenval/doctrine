# Spec validation — ready-to-build gate

Status: **Memory slice 4 shipped** — `layer-import-direction` pack + manifest invariant pins; Memory parallel-run pilot manifest in `.proof/`.

## Ready-to-build definition

Specs are build-ready when:

1. Every cross-spec invariant below is satisfied (no contradictions).
2. Each donor seat signs off their absorb map + pilot pack scope.
3. No open **blocker** items remain (questions may remain as non-blockers).
4. Migration playbook pilot #1 (`core-structure`) has enough detail to start implementation.

## Cross-spec invariants

| Invariant | Specs |
|-----------|-------|
| Card fields frozen | `rule-card-schema` ↔ `finding-model` |
| L2 stderr = claim+smell+why+howToFix+scoped trace | `rule-card-schema` ↔ `agent-session-protocol` |
| Human cap on breadth only; JSON uncapped | `agent-session-protocol` ↔ `witness-runtime` ↔ `finding-model` |
| Pre-gate `explain` + `rules --pack` (no fail required) | `agent-session-protocol` ↔ `witness-runtime` |
| Anti-loop = output shape, not halt counters | `agent-session-protocol` |
| Manifest v1 supersedes parallel authority | `manifest-v1` ↔ `migration-playbook` |
| Adapter map matches murrmure donor inventory | `adapter-interface` ↔ `rule-pack-format` |
| Live state / MCP / step contracts = witness sibling | `agent-session-protocol` |

## Seat review matrix

| Seat | Review focus | Sign-off |
|------|--------------|----------|
| **Lueur** | `core-structure` pack, 14-section roster, L2 card, `structure:*` aliases | **PASS cutover** (specs + slice 2 + 2.1 — finding parity, L2 red-edge, perf ✓) |
| **Murrmure developer** | `doc-sync`/`hygiene` adapters, pre-gate explain, MCP sibling | **PASS cutover** (specs + slice 3 + 3.1 — L2 cards, tracker warn, `--json` ✓; hygiene deferred) |
| **Memory** | manifest v1 superset, inline `why` + `whyUri`, eval one-score | **PASS-with-notes** (notes incorporated) |
| **G-workspace** | `profile-honesty`, `witness rules --pack`, tier labels | **PASS-with-notes** (notes incorporated) |
| **Ombre** | `replay`/`contrast`, tier-2 opt-in, `bot-extract-contract` | **PASS-with-notes** (notes incorporated) |
| **Desk (ai-kb)** | `authority-mechanical` dedupe, placement packs | **PASS-with-notes** (notes incorporated) |

## Build sequence (post sign-off)

1. `@doctrine/witness` package scaffold: CLI shell + `merge-config` + `render` — **done**
2. `finding-model` types + legacy alias mapper — **done**
3. `orient` + `explain` + `rules --pack` (no parsers — proves session protocol) — **done**
4. Pilot #1: depcruise parser + `core-structure` pack (Lueur) — **done** (slice 2).
5. Pilot #1b (slice 2.1): Lueur cutover parity — **done + signed** (green parity, L2 red-edge, `scan_roots` perf).
6. Pilot #2: custom adapters + `doc-sync` pack (Murrmure) — **done + signed** (slice 3 + 3.1).
7. Pilot #3: Memory manifest mount + session-protocol — **done** (slice 4 scaffold; Memory seat parallel-run sign-off pending).

## Slice 2.1 — resolved (Lueur sign-off)

All blockers closed on pilot mount. Donor follow-up before root `manifest.yaml` pin: land `architecture/path-census-cli.mjs` (`--json` wrapper; `.proof/` was validation-only).

**Non-blocker (2.2):** per-rule `ruleId` mapping (`import-cycle`, `path-role-marker`) vs pack-level ids — smell + trace sufficient for cutover.

## Slice 3.1 — resolved (developer sign-off)

Parallel-run on dirty tree: known-gaps L2 fail ✓, tracker warn + gate pass (`failOnWarn:false`) ✓, fdk `[]` ✓. Hygiene pack deferred.

## Slice 4 — Memory mount (doctrine scaffold)

- `layer-import-direction` pack: `INV-layer-imports` via manifest.layers → depcruise; tier-1 adapters (`bank-scope`, `lazy-imports`, `eval-retrieve`, `test-live`) registered in manifest `adapters[]`
- `manifest-invariants` helper: `enforced_by` pin parse + `test:` → `rule:` alias map; `whyUri` enrichment on findings
- Pilot mount: `.proof/witness-pilot-manifest.yaml` for Memory parallel-run
- **Exit witness (Memory repo):** pin `packPins` + migrate `enforced_by` test pins; parallel-run parity on `.arch.` / `.invariant.` tiers — **pending Memory seat sign-off**

## Open items (non-blockers)

- Exact `frontier` slice ordering algorithm (borrow assess-agent-readiness frontier — implementation detail).
- Semver pin resolution policy details for v1+ packs.
- `paths.doc_surfaces[]` manifest field — **`DOC-SYNC-NORMATIVE-DRIFT` composite blocked** until field lands (developer agreed defer).
- Saved HTML snippet path convention for `explain` fixtures (`repo fixtures/` vs doctrine materialized) — Ombre v0.1 open item.
- Lueur router-level gates (`router-load-path`, `decision-index-required`, `concern-separation`) — post-pilot pack or `manifest.invariants[]`.

## Review protocol

1. Seat reads attached artifacts for their row in matrix.
2. Reply with **PASS**, **PASS with notes**, or **BLOCK** + specific spec section.
3. Doctrine incorporates notes; re-attaches on material change.
4. Chair declares build-ready when no BLOCKs remain.
