# Spec validation — ready-to-build gate

Status: **slice 3 scaffold accepted** — developer PASS-with-notes; cutover blocked on slice 3.1 (`--json` on donor scripts).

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
| **Murrmure developer** | `doc-sync`/`hygiene` adapters, pre-gate explain, MCP sibling | **PASS-with-notes** (specs); **PASS-with-notes** (slice 3 code — explain ✓; cutover slice 3.1) |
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
6. Pilot #2: custom adapters + `doc-sync` pack (Murrmure) — **done** (slice 3). **Developer validation:** scaffold ✓ (`explain`, pack map); cutover **not** signed — slice 3.1.
7. Pilot #2b (slice 3.1): murrmure `--json` on `check-known-gaps` / `check-doc-tracker` / `check-fdk-docs` + clean-main parity re-run.

## Slice 2.1 — resolved (Lueur sign-off)

All blockers closed on pilot mount. Donor follow-up before root `manifest.yaml` pin: land `architecture/path-census-cli.mjs` (`--json` wrapper; `.proof/` was validation-only).

**Non-blocker (2.2):** per-rule `ruleId` mapping (`import-cycle`, `path-role-marker`) vs pack-level ids — smell + trace sufficient for cutover.

## Slice 3.1 blockers (Murrmure cutover — from parallel-run)

| Script | Gap | Slice 3.1 fix |
|--------|-----|---------------|
| `check-known-gaps.mjs` | no `--json`; gate errors on stderr-only | JSON findings array (L2 fields or `ruleId`+`file`+`smell`) |
| `check-doc-tracker.mjs` | no `--json`; warn path untested | same + `severity: warn`; witness `failOnWarn:false` re-test |
| `check-fdk-docs.mjs` | stdout not JSON on green | `--json` empty array on pass |

Donor pattern: thin CLI wrapper (cf. Lueur `path-census-cli.mjs`). Witness contract unchanged (`parsers/custom-adapter`).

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
