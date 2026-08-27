# Spec validation — ready-to-build gate

Status: **slice 2.1 implemented** — Lueur cutover parity hooks landed; re-validation requested.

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
| **Lueur** | `core-structure` pack, 14-section roster, L2 card, `structure:*` aliases | **PASS-with-notes** (specs); **PASS-with-notes** (slice 2 code — exit witness ✓, cutover slice 2.1) |
| **Murrmure developer** | `doc-sync`/`hygiene` adapters, pre-gate explain, MCP sibling | **PASS-with-notes** (notes incorporated) |
| **Memory** | manifest v1 superset, inline `why` + `whyUri`, eval one-score | **PASS-with-notes** (notes incorporated) |
| **G-workspace** | `profile-honesty`, `witness rules --pack`, tier labels | **PASS-with-notes** (notes incorporated) |
| **Ombre** | `replay`/`contrast`, tier-2 opt-in, `bot-extract-contract` | **PASS-with-notes** (notes incorporated) |
| **Desk (ai-kb)** | `authority-mechanical` dedupe, placement packs | **PASS-with-notes** (notes incorporated) |

## Build sequence (post sign-off)

1. `@doctrine/witness` package scaffold: CLI shell + `merge-config` + `render` — **done**
2. `finding-model` types + legacy alias mapper — **done**
3. `orient` + `explain` + `rules --pack` (no parsers — proves session protocol) — **done**
4. Pilot #1: depcruise parser + `core-structure` pack (Lueur) — **done** (slice 2). **Lueur validation:** exit witness ✓ on main (`dependency-graph`, `path-policy`, `explain`); parallel-run cutover **not** signed — see slice 2.1 blockers below.
5. Pilot #1b (slice 2.1): Lueur parser parity — **done** (mount `paths.depcruise_config`, `paths.scan_roots`, `parsers/path-census` for `path-policy`). **Lueur re-validation requested** — finding parity + L2-on-fail on red edge.
6. Pilot #2: custom adapters + `doc-sync` pack (Murrmure) — next (slice 3)

## Slice 2.1 blockers (Lueur cutover — from parallel-run)

| # | Gap | Slice 2.1 fix |
|---|-----|---------------|
| 1 | Parser parity — witness `buildDepcruiseConfig(layers)` vs Lueur `.dependency-cruiser.cjs` (doors, kit rules, cross-feature bans) | Mount donor depcruise config or generate layers from architecture |
| 2 | `path-policy` carrier — Lueur uses `path-census.mjs`; witness binds to depcruise | Add `parsers/path-census` adapter; rebind `path-policy` section |
| 3 | Scan roots — Lueur cruises `src agent scripts e2e`; witness defaults to `.` (slow on main) | `manifest.paths.scan_roots[]` or argv parity |
| 4 | L2 on fail — untested on clean main | Re-validate on known red edge after #1 lands |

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
