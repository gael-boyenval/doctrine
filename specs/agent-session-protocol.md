# Agent session protocol

How a cold agent discovers rules, scopes work, and avoids context dumps and fix loops. Sibling to [witness-runtime.md](./witness-runtime.md) — witness implements surfaces; this spec defines session behavior.

## Doctrine catalog context

`@doctrine/witness` is one tool among many in Doctrine: skills, standards packages, cookbooks, ADRs. Witness **references** siblings by stable ID (`recipe:`, `skill:`, `rule-card:`) and never inlines corpus.

`assess-agent-readiness` thins to: orient → frontier → witness scope flags + recipe IDs.

## Session loop

Agent must not write files until step 1 completes.

```
orient → discover → scope → act → witness → expand
```

| Step | Command | Purpose | Parser cost |
|------|---------|---------|-------------|
| 1 Orient | `witness orient` | manifest, pack pins, tier roster, default gate, scope flags | none |
| 2 Discover | `witness rules --pack <id>` / `witness pack <id> --list` | pre-write rule catalog before edits; `explain` without gate if needed | none |
| 3 Scope | declare `--pack`, `--rule`, `--path`, `--section`, `--since` | bound work before edits | — |
| 4 Act | human task | implementation in declared scope | — |
| 5 Witness | `witness gate --scope <declared>` | re-check narrower than full repo | scoped |
| 6 Expand | widen tier/pack/area | only when scoped gate clean | incremental |

## Output surfaces

Dual channel on every gate run.

| Surface | When | Agent receives |
|---------|------|----------------|
| registry | `orient` | packs, tiers, filters — no findings |
| summary | `gate` fail (human) | ≤5 cards + frontier headline + `+N more` pointer |
| cards | default human stderr | one actionable issue per card ([rule-card-schema](./rule-card-schema.md)) |
| json | `--json <path>` | full scoped `Findings[]` — **uncapped** (CI/adapters replay/filter) |
| deep | `explain <ruleId>` | full card + `skill://` / `recipe:` URI |

- stderr/stdout = reasoning surface for the agent
- JSON file = machine contract for replay and tooling
- Never bulk-dump doctrine; load deep links only on dispute or `explain`

## Information depth ladder

Four levels (cheap → deep). Agent **pulls** deeper levels; witness never dumps corpus at `orient`.

| Level | Name | Command | Cost | Agent gets |
|-------|------|---------|------|------------|
| **L1** | Registry | `orient` | none | packs, rules index, tier order, scope flags (<30s, no parsers) |
| **L2** | Action card | `gate` fail | parsers | **`claim` + `smell` + `why` (1–2 sentences) + `howToFix`** inline; `trace` scoped to hit; optional `whyUri` → L4 corpus |
| **L3** | Rule deep | `explain <ruleId>` | none | full `why`, manifest invariant `statement`/`note`, examples, `sources` — only if L2 insufficient |
| **L4** | Corpus | URI from L2/L3 | retrieval | `recipe:` / `specs/tasks/NNN-*.md` / ADR — on demand, never bulk at orient |

**Bundle:** `witness dossier <ruleId> [--path P]` — L3 context in one fetch for stuck cases (maps Lueur `structure:debt -- <path>`).

### L2 completeness (required)

Default fail output must be **L2-complete**. Agent acts from the card without re-running gate. `explain` is opt-in.

- `howToFix` is inline actionable steps or a short decision tree — not a bare doc pointer.
- `why` is **always inlined** (1–2 sentences) on every card — never assertion-only with rationale upstream. Optional `whyUri` points at manifest `INV-*`, task-spec donor, or ADR for L4.
- `trace` includes path scope for the specific hit (e.g. `witness gate --rule X --path src/foo.ts`).
- Gate failure must be as informative as pre-write `structure:rules` / `pack --list` — not thinner.

### Cap policy

- Cap hides **breadth** (frontier dequeue, ≤5 cards) — not **depth** on each card shown.
- Each human stderr card is fully L2; never a truncated smell-only stub.
- `--json` carries full scoped `Findings[]` (uncapped) for tooling; human stderr shows one frontier slice at a time.

`orient` advertises `explainKinds: ["skill", "fixture", "live-browser"]` and **per-check tier labels** (e.g. journey shape = tier-0/1, Playwright runtime = tier-2). Default gate never requires `live-browser`; tier-2 only when agent explicitly widens scope.

Rules:

- **Pre-gate fetch:** `explain <ruleId>` and `witness rules --pack <id>` (alias `pack --list`) work **without** a failing gate — agent reads why first, fixes once, runs narrow `gate` to confirm. This is the read-only side murrmure `check-*.mjs` and G-workspace profile/journey checks never built.
- L3/L4 commands **never re-run parsers** (except `dossier` may read files in `sources[]`).
- Repeat failure: hint `explain` or `dossier` — not another full `gate`.
- **Live state** (MCP contracts, journal, step contracts) is a **sibling** to witness — not inside it. Murrmure `murrmure_list_step_contracts` pattern stays parallel.

Goal: **fix from the card, check once per slice** — inspect locally, fix, one scoped re-check.

## Progressive disclosure

1. **Orient first** — agent learns what rules exist and default gate composition without running parsers.
2. **Cap human cards only** — default max 5 findings on stderr/stdout per turn. `--json` returns all scoped findings; `session.humanCap` and `session.humanTruncated` metadata describe what was hidden from the human surface.
3. **Frontier queue** — when failures exceed cap, `witness frontier` returns ordered slices with one witness command each (borrow assess-agent-readiness frontier model).
4. **Scoped explain** — one rule at a time; recipes/skills loaded only when `howToFix` is a URI or agent calls `explain`.
5. **STALE not UNKNOWN** — paths outside declared scope are marked stale in JSON, not re-parsed or listed as failures.

## Big refactor / many failures

### Work ordering

- Pack `dependsOn` enforces order (orient → structure → doc-sync).
- Tier roster enforces tier-0 before tier-1 expansion.
- Agent cannot cherry-pick easy lint while dependency graph is broken.

### Scoped re-check

After a fix, re-run only:

```
witness gate --pack doc-sync --path apps/docs/
witness gate --rule DOC-SYNC-KNOWN-GAPS
witness gate --section dependency-graph
witness gate --since origin/main
```

Unaffected areas stay out of scope; do not re-run full monorepo check each iteration.

### Anti-loop

Witness prevents spin via **output shape**, not halt counters or skill escalation.

| Mechanism | Behavior |
|-----------|----------|
| **Frontier dequeue** | Human stderr shows only `frontier[0]` findings; slice N+1 hidden until head `witness` command passes |
| **Human cap** | ≤5 cards on stderr; agent cannot see 200 unrelated failures in one turn |
| **Scoped `trace`** | Every card's `trace` re-runs the **narrowest** scope (rule + path); witness never suggests full-repo rerun mid-slice |
| **Eval-style gates** | One probe / one score per run (Memory eval pattern) — not whole-corpus re-run per fix |
| **Work order** | `dependsOn` blocks lower-priority packs from surfacing while upstream slice is red |

Witness does **not** count failure cycles or halt the agent. Stuck on a `ruleId` → escalate depth (`explain` / `dossier`), then one scoped `gate` to confirm — not change-check-change-check.

### Frontier slice contract

Each slice includes:

- `headline` — one-line outcome
- `ruleIds[]` — in-scope failures
- `witness` — exact scoped re-run command
- `dependsOn[]` — prior slices that must pass

Agent completes one slice witness before starting the next.

## What we do not return

- Full pack source or parser output blobs
- Entire assess-agent-readiness corpus
- All failing files when >5 (use frontier + scoped re-run)
- Tier-2/browser results unless explicitly requested

## CLI examples

```bash
# Cold start
witness orient --json /tmp/orient.json
witness pack doc-sync --list

# Scoped work
witness gate --pack doc-sync --path apps/docs/ --json /tmp/gate.json
witness explain DOC-SYNC-KNOWN-GAPS

# Many failures
witness frontier --json /tmp/frontier.json
witness gate --section dependency-graph --json /tmp/section.json
```

## Integration with skills

| Situation | Pointer |
|-----------|---------|
| Disputed rule rationale | `skill:assess-agent-readiness` + `recipe:<id>` |
| Murrmure hub semantics | `skill:murrmure-agent` |
| Implementation patterns | project-local skills via `howToFix` URI |

Skills are not substitutes for witness gate; they supplement discover and dispute resolution.

## Repo absorb maps (donor notes)

Witness absorbs existing patterns; doctrine CLI **aliases** legacy commands until pack mount replaces them.

### Lueur

| Witness command | Lueur today | Witness adds |
|-----------------|-------------|--------------|
| `orient` | `decisions:index` + AGENTS.md load-path rows | manifest + pack pins in one <30s surface |
| `explain <ruleId>` | `structure:rules` (pre-write catalog) | L3 single-rule fetch; L2 action card must be complete on `gate` fail without calling this |
| `gate --path` | `structure:debt -- <path>` | `--pack` / `--section` knobs + human cap |
| `gate --section dependency-graph` | `structure:graph` | section-scoped depcruise run |
| `check` | `structure:check` | `gate` + `review` per `tierRoster` |
| `gate` vs `review` | `structure:debt` vs `structure:review` | same dual-audience split |
| scoped behavior oracle | `test:unit:slice <path>` | **stay parallel** — do not merge into witness |

Anti-loop / frontier: Lueur honest stack exposes full stderr today → witness caps **breadth** (frontier dequeue), keeps **L2 depth** on each card. Pre-write `structure:rules` + scoped `trace` broke the change⇄check loop.

### Memory

| Witness step | Memory today | Witness adds |
|--------------|--------------|--------------|
| `orient` | `AGENTS.md` load + skim `manifest.yaml` pins | same, no parsers; prose already forbids writes before `reflect`/`recall` |
| `discover` | hunt `enforced_by` test files + task spec sections | `explain <ruleId>`; invariant registry is index |
| scoped `gate` | `bun test .arch.` / `.invariant.` filename tiers | alias until mounted; do not replace |
| tier-1 | `test:live`, `bun run eval` | `--tier-max 0` on default gate |
| anti-loop | eval gates: one production retrieve score | frontier cap on human stderr (missing piece today) |

Memory L2 action card amendment: every card inlines `why` (1–2 sentences) + `whyUri`; `bun test` assertion dumps must link to `manifest.yaml` `INV-*` rationale — agent chooses L4 depth, witness never forces re-run to learn why.

### Ombre (bot-space / extraction)

Worst loop today: eval failed → headed browser → tweak → full validation gate.

| Witness feature | Ombre today | Witness adds |
|-----------------|-------------|--------------|
| replay on finding | eval stderr only | `replay` block: eval JSON, page URL, `evalScripts[]` — reason offline |
| `explain` | open browser to see DOM | skill/fixture URI + saved HTML snippet — no browser |
| depth kinds | implicit | `orient` lists `skill \| fixture \| live-browser`; live-browser = tier-2 opt-in |
| `bot-extract-contract` card | "eval failed" | `contrast.expected` vs `contrast.actual` on card (e.g. `profiles[] count 0`) |
| pre-write sheet | `validation.md` checklist only after fail | `witness rules --pack bot-extract-contract` before missions |

KPI: one failed extraction → card + optional `explain` → patch eval → `witness gate --rule BOT-EXTRACT-TAG-PICTURE --path evals/tag-picture.js` — no headed browser unless agent widens to tier-2.

### Murrmure (developer)

| Level | Murrmure today | Witness command |
|-------|----------------|-----------------|
| registry | AGENTS.md + workspace rules | `orient` |
| rule card (read-only) | **missing** for `check-*.mjs` | `explain <ruleId>` — claim/why/smell/howToFix, no parsers, **no fail required** |
| scoped proof | single `check-*.mjs` | `gate --pack doc-sync --path …` |
| deep corpus | `skill/reference/*.md`, `studio-specs/current` | `whyUri` / `skill:` / `recipe:` on card |
| live state | handler Task+Protocol+Contracts; `murrmure_list_step_contracts` | **sibling** — not inside witness |

**Good donor:** handler assignments ship orient + scoped branches before file touches. **Bad today:** `check:docs-proof` is binary stderr — no `explain DOC-SYNC-TRACKER-REF`. Witness steals Lueur `structure:rules` read-only UX for murrmure check lane.

### G-workspace (print-business)

Already ships **L2 on fail** (`check-profiles` / `check-journeys`: Rule/What/Why/Use/Rerun ≈ frozen card schema).

| Gap today | Witness fix |
|-----------|-------------|
| no pre-write sheet for `profile-slots` + `journey-spine` | `witness rules --pack profile-honesty` before touching `profiles.ts` or `e2e/journeys/` |
| `explain` unreachable without gate fail | `explain <ruleId>` + `whyUri: recipe:DE-R14` / `recipe:TJ-R15` on card |
| tier confusion (`test:e2e` vs `test:e2e:shape`) | `orient` advertises journey shape = tier-0/1, Playwright runtime = tier-2 |

**Loop-breaker priority for this repo:** pre-write `witness rules --pack` — not broader caps. Scoped `trace` (`Rerun:`) already present; add `whyUri` to cookbooks not yet on card.

### Desk (ai-kb)

| Gap today | Witness fix |
|-----------|-------------|
| no pre-write before canon/sessions writes | `witness rules --pack desk-placement` + `router-orient` |
| decision vs doc surfaces conflated | `authority-mechanical` (`DESK-PD-*`) separate from `doc-sync` (`DOC-SYNC-*`) |
| script syntax | `DESK-SCRIPT-SYNTAX` stay-local unless folded into `desk-placement` later |
