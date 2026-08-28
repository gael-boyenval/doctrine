# Spec validation — ready-to-build gate

Status: **All playbook parallel-runs signed** — witness migration scaffold complete; per-repo root manifest pins deferred.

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
| **Memory** | manifest v1 superset, inline `why` + `whyUri`, eval one-score | **PASS cutover** (slice 4 — green parity tier-0, L2 red-edge bank-scope ✓; `test:` pin migration + tier-1 eval deferred) |
| **G-workspace** | `profile-honesty`, `witness rules --pack`, tier labels | **PASS cutover** (slice 5 — 3-pack green, self-test negatives, L2 red-edge + pre-write rules ✓; root pin deferred) |
| **Ombre** | `replay`/`contrast`, tier-2 opt-in, `bot-extract-contract` | **PASS cutover** (slice 6 — tier-0 green, tier-1 extract + contrast/replay L2 red-edge ✓; tier-2 browser stay-local) |
| **Desk (ai-kb)** | `authority-mechanical` dedupe, placement packs | **PASS cutover** (slice 7 — green 5-pack, pre-write rules, sessions L2 red-edge ✓; umbrella ruleIds deferred) |

## Build sequence (post sign-off)

1. `@doctrine/witness` package scaffold: CLI shell + `merge-config` + `render` — **done**
2. `finding-model` types + legacy alias mapper — **done**
3. `orient` + `explain` + `rules --pack` (no parsers — proves session protocol) — **done**
4. Pilot #1: depcruise parser + `core-structure` pack (Lueur) — **done** (slice 2).
5. Pilot #1b (slice 2.1): Lueur cutover parity — **done + signed** (green parity, L2 red-edge, `scan_roots` perf).
6. Pilot #2: custom adapters + `doc-sync` pack (Murrmure) — **done + signed** (slice 3 + 3.1).
7. Pilot #3: Memory manifest mount + session-protocol — **done + signed** (slice 4).
8. Pilot #4: G-workspace `profile-honesty` + `profile-slots` + `journey-spine` — **done + signed** (slice 5).
9. Pilot #5: Ombre `bot-space-tier0` + `bot-extract-contract` — **done + signed** (slice 6).
10. Pilot #6: ai-kb desk placement packs — **done + signed** (slice 7).

## Slice 2.1 — resolved (Lueur sign-off)

All blockers closed on pilot mount. Donor follow-up before root `manifest.yaml` pin: land `architecture/path-census-cli.mjs` (`--json` wrapper; `.proof/` was validation-only).

**Non-blocker (2.2):** per-rule `ruleId` mapping (`import-cycle`, `path-role-marker`) vs pack-level ids — smell + trace sufficient for cutover.

## Slice 3.1 — resolved (developer sign-off)

Parallel-run on dirty tree: known-gaps L2 fail ✓, tracker warn + gate pass (`failOnWarn:false`) ✓, fdk `[]` ✓. Hygiene pack deferred.

## Slice 4 — resolved (Memory sign-off)

Parallel-run on memory repo (`614134f`): tier-0 sections green (bank-scope, lazy-imports, layer-imports); L2 red-edge on `INV-bank-scope` with `whyUri` ✓; default `tierRoster: [0]` excludes tier-1 ✓.

**Non-blocker:** `enforced_by: test:` → `rule:` migration + root manifest pin deferred; tier-1 eval/test-live parity offline (`WITNESS_RUN_TIER1=1`).

## Slice 5 — resolved (G-workspace sign-off)

Parallel-run on G repo: 3 packs green (`check-profiles` / `check-profile-slots` / `check-journeys` parity); self-test negatives ✓; L2 red-edge + `witness rules --pack profile-honesty` pre-write ✓.

**Non-blocker:** tier-1 turbo stub excluded from default gate; root manifest pin deferred.

## Slice 7 — resolved (Desk sign-off)

Parallel-run on ai-kb: 5 packs green; `witness rules --pack desk-placement` pre-write ✓; sessions nested dir red-edge (`DESK-ORIENT-SESSIONS` ↔ legacy `DESK-SESSIONS-FLAT`) L2-complete ✓.

**Non-blocker:** umbrella ruleIds per pack (granular `DESK-*` 1:1 deferred); `DESK-SCRIPT-SYNTAX` + opensrc stay-local; root pin + native `--json` on `check.mjs` gates cutover.

## Slice 6 — resolved (Ombre sign-off)

Parallel-run on ombre/Cloak: tier-0 `bot-space-tier0` green (migration-chain, project-root, browser-config); tier-1 `bot-extract-contract` extract-eval pass; L2 red-edge on `BOT-EXTRACT-TAG-PICTURE` with `contrast` + `replay` + `whyUri` ✓; default `tierRoster: [0]` excludes tier-1 from bot-space gate ✓.

**Non-blocker:** tier-2 headed browser smoke stays manual; root manifest pin deferred; offline fixture eval only.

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
