# Migration playbook

Rollout order from donor repos to `@doctrine/witness` packs. No code in this phase — spec and inventory only.

## Principles

1. Prove composer on tier-0 text/custom adapters before heavy parsers (depcruise, eslint).
2. One completion witness per migration slice.
3. Manifest v1 is mount authority before pack extraction.
4. Legacy check scripts stay until pack pin replaces them; run both in parallel one release.

## Order

### 1. Lueur — `core-structure` (pilot #1)

- Donor: 14-section census, depcruise layers, knip, rev-dep, path policy
- Prove: orchestrator + depcruise parser + composite rules + section scoping
- Exit witness: `witness gate --pack core-structure --section dependency-graph` clean on Lueur main — **met** (slice 2 scaffold; see slice 2.1 for cutover)
- Note: `architecture.cjs` becomes generated view from manifest

#### 1b. Lueur — slice 2.1 (cutover parity)

- Mount Lueur `.dependency-cruiser.cjs` (or manifest-generated equivalent)
- Split `path-policy` → `parsers/path-census` (not depcruise)
- Add `manifest.paths.scan_roots` (e.g. `src`, `agent`, `scripts`, `e2e`)
- Re-validate L2 cards on a known failing edge
- Exit witness: parallel-run finding parity (not just exit code) on red + green — **met** (Lueur slice 2.1 sign-off)

### 2. Murrmure + desk — `doc-sync` (pilot #2) — **slice 3 built; cutover slice 3.1**

- Parallel dual-run: `pnpm check:docs-proof` (and per-script `check-*.mjs`) alongside `witness gate --pack doc-sync` until findings match
- Exit witness: murrmure manifest pin + doc-sync gate clean; desk `doc-sync` rules feed shared pack

#### 2b. Murrmure — slice 3.1 (cutover parity) — **built; validation pending**

- Add `--json` findings output to three tier-0 check scripts (or CLI wrappers) — **done** (`witness-findings.mjs`)
- Re-run green-main parity + L2 cards on red edge (known-gaps drift case)
- Re-test tracker warn vs gate status (`failOnWarn: false`)
- Exit witness: parallel-run finding parity signed by developer seat

### 3. Memory — manifest mount + session-protocol pilot #2

- Donor: manifest v1 shape (do not fork) — use Memory `manifest.yaml` as reference L1
- Session-protocol pilot #2 (after Lueur `core-structure` lands): alias `bun test .arch.` / `.invariant.` → scoped `witness gate`; orient via AGENTS.md + manifest pins
- Prove: invariant registry `enforced_by` → `rule:<pack>/<id>` pins; human stderr cap + uncapped JSON
- Exit witness: Memory repo pins doctrine packs; legacy test tiers aliased not replaced until mounted

**Tier-1 `adapters[]` (stay-local, explicit):**

| adapterId | witness | tier |
|-----------|---------|------|
| `adapter.bank-scope` | `bank-scope` checks | 1 |
| `adapter.lazy-imports` | lazy-import oracle | 1 |
| `adapter.eval-retrieve` | `bun run eval` (one production retrieve score) | 1 |
| `adapter.test-live` | `test:live` | 1 |

Not in default `tierRoster: [0]`.

### 4. G-workspace — `profile-slots` + `profile-honesty` + `journey-spine`

- Donors: `profile-slots-schema.json`, `sample-profile-honesty-report.json`, negatives dir contract
- Manifest pins **all three packs** separately (not `profile-honesty` as composite umbrella)
- Prove: JSON schema mount + legacy stderr mapping at parser boundary
- Exit witness: `pnpm check:profiles` → `witness gate --pack profile-honesty` (per-pack gates also available for `profile-slots`, `journey-spine`)
- **Stay tier-1:** `monorepo-affected-tier0` turbo adapter — register in `adapters[]`, exclude from default `tierRoster`

### 5. Ombre — `bot-space-tier0`

- Donor: migration chain, project-root marker, browser config sync
- Prove: tier-2 adapter interface; tier-0 rules in pack
- Exit witness: bot space default gate tier-0 only

### 6. ai-kb desk — placement packs

- Packs: `memory-routing`, `catalog-sync`, `router-orient`, `desk-placement`, `authority-mechanical`
- After doc-sync composer proven (step 2)
- **Pre-write loop-breakers:** `witness rules --pack desk-placement` + `witness rules --pack router-orient` before canon/sessions writes (parallel G-workspace `profile-honesty` pattern)

**Stay-local (not witness scope):**

- `verify-desk-work` lifecycle hooks
- opensrc cache witness (no network)
- `.mrmr/` bindings
- `DESK-SCRIPT-SYNTAX` — trivial `node --check` on desk scripts unless later folded into `desk-placement` adapter

## Per-slice checklist

- [ ] Inventory: adapterId → ruleId map against frozen schema
- [ ] Negatives self-test probes committed
- [ ] manifest v1 snippet with `packPins` + `paths`
- [ ] Parallel run: `pnpm check:docs-proof` / legacy `check-*.mjs` + `witness gate` same findings
- [ ] Remove old script from default `check` ladder
- [ ] Update assess-agent-readiness package mapping (criteria → ruleId)

## assess-agent-readiness thinning

| Phase | Skill retains | Moves to witness |
|-------|---------------|------------------|
| Now | Full assessment procedure | — |
| After pilot 1–2 | Orient, frontier, dispute retrieval | Tier-0 deterministic criteria |
| End state | Profile picker, procedural gaps | All pack-backed criteria |

## Non-goals (this slice)

- Implementing parsers (separate build work)
- Migrating tier-1 Playwright / browser smoke into default gate
- Replacing project planners, issue trackers, or implementation skills
