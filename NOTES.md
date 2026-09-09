# Context doctrine — working notes

Session: 2026-09-01. Scratch. Not a spec.

## Frame

Context should be **derived, not authored**. Same argument memory makes about observations:
a derived layer is safe because it is regenerable. A hand-written spec is operator state
pretending to be derived.

Goal is not "less markdown". Goal is: **no markdown that can go stale without something
turning red.**

## Layers today

| # | Layer | Owns | State |
|---|-------|------|-------|
| 1 | Standards corpus (`assess-agent-readiness`) | what good looks like | exists, large, hand-written |
| 2 | Witness (`@doctrine/witness`) | mechanical enforcement + discovery surface | slice 1 shipped |
| 3 | Memory | cross-session durable context | shipped, 029 slices |
| 4 | Murrmure | cross-space coordination | shipped |
| 5 | AGENTS.md + manifest.yaml + arch tests | prose bound to a machine record | pattern proven in `memory` |
| 6 | Tests as oracle | behavior proof | exists; does not *emit* context |
| 7 | **Product surface** | journey / UI / component API / design tokens | **missing** |

## Diagnosis

Layer 7 is the gap. Consequences observed:

- agents cannot see the user journey, cannot reason about optimizing it
- UI layer + component API opaque to agents
- specs/plans/tasks are the fallback, and they are hard to author, hard to validate, and rot

Two distinct problems hiding under "specs are hard":

- **A. Product comprehension** — agent does not know what exists. Read-time failure.
- **B. Work definition** — plan/spec/task hard for human to validate cheaply. Review-surface failure.

## Confirmed by GB

Journey failure is **read-time**. Agent cannot answer "where does the user click, what does he
see, where does it lead" in one go. Reconstructing it from source is too expensive, so review and
research phases run without the context they need.

Plan failure is **attention**. Too much text, GB stops reading with full seriousness, build goes
somewhere unexpected. Compounded by slicing too big.

## Convergence: one missing primitive

Three review surfaces wanted, all the same shape:

| Surface | Anchor |
|---------|--------|
| design / UI in iframe | DOM element |
| plan / spec / task | line or item |
| journey | step |

= artifact with addressable nodes + comment on a node + comments flow back to agent as work.
One mechanism, three renderers. Murrmure already owns the transport; a comment is a payload type.

## Two rules that fall out

**1. Slice size is upstream of review burden.** `memory` proves it: 29 numbered tasks, each
shippable, each spec readable *because the slice is small*. No formatting rescues a plan for a
three-week feature.

**2. A plan is a list of decisions, not a list of steps.** Plans are long because they restate
derivable things — codebase, file lists, step enumeration. With witness + journey map + memory in
place, none of that belongs in the plan. What remains is what could have gone either way. Five
decisions reviewed seriously in two minutes beats eighty lines skimmed.

## Journey map — source of truth

Fork: derive from e2e tests (proof-backed, incomplete) vs routes+components (complete, unproven).

Lean: **tests primary**. Then an untested journey renders as a gap on the map, and the map is
self-enforcing rather than another artifact that drifts.

## Placement rule

**Doctrine holds what is common to all spaces.** UI/anchored review lives here, not per-product.

## Existing POCs — two halves of the same system

**Sillage** (`dossier sans titre`) — deterministic decision emitter. 2–4 undodgeable questions →
brief with constraints + stance. Soft-determinism: same kit + answers + paths → byte-identical
brief. Programs: `dev-plan`, `build-vs-buy`, `wayfinder-work`, `wayfinder-chart`, `test-placement`.
Explicit non-goal: no document skeletons. **This is "plan = decisions", already built.**

**Specflow** — phased artifacts across fresh context windows. `discovery → stories → architecture
→ tasks`. Authority domain-anchored (later artifact loses to earlier on the earlier's domain).
Manifest is the only state. **Minimal addressing: `F#` `Q#` `S#` `A#` `T#` so conflicts are
pointable** — the anchor primitive, already specified, for text.

Sillage decides. Specflow keeps decisions consistent across contexts and pointable. One system.

## The ladder

One altitude at a time. Each generates the next only on arrival (just-in-time).

| Altitude | Process | GB validates | Anchor | Home |
|---|---|---|---|---|
| Fleet | Murrmure meeting → directives | affected spaces + the contract | contract key | murrmure |
| Space | Sillage decision program | the decisions | decision id | doctrine |
| Feature | Specflow phases | what, then how — one phase at a time | `F#`/`S#`/`A#` | doctrine |
| Task | one slice spec | scope + exit witness | `T#` | the space |
| Build | witness + journey map + memory | nothing — it turns red | rule id / step id | doctrine pkg |
| Review | anchored comments | the built thing | DOM node / line / step | doctrine |

## Cross-space planning

Never plan below the directive level for another space. A directive states what a space must
**satisfy** — a contract — not how. Each space re-derives its own plan locally with its own
witness and memory.

Execution context differing per space is not the problem to solve; it is the reason the contract
is the unit of exchange. Murrmure already does this. It has not been used as the top of a
planning ladder.

## htmx-minimal-proto — the wireframe lab

Further along than expected. Already ships:

- `journey.json` — screens, actions (`surface.verb` → to / label / fork / intent), per-screen allowlists
- DOM anchors: `data-kit` `data-state` `data-part` `data-action` `data-screen` `data-doc`
- Lab: iframe + overlays + click intercept + notes panel — **review surface exists in prototype**
- `export/<project>/journeys/<id>/` — one journey = self-contained package for cold build agents
- `npm run lint:structure` — grammar enforced mechanically, script is SoT
- multi-project by design (`lab.config.json` mount, `mount/` symlink farm)

### Correction to the earlier journey-map call

Not derived from e2e tests. **Authored in the lab; the test is derived from it.**
`journey.json` already *is* an e2e spec — screens = states, actions = clicks, allowlist =
reachability. Generate Playwright from it. Witness already has a `journey-spine` pack.

Loop: author intent in lab → export as directive → product space builds → same file proves the
product matches. Prototype journey and product e2e go red together.

### Where artifacts live

**Tool in doctrine, artifacts in the product space, lab mounts them.** `lab.config.json` already
does this. Co-location is what makes drift visible; a separate prototype space guarantees drift.

## THE deliverable: one anchor grammar + one comment type

Five tools, five anchor schemes, no shared grammar:

| Tool | Anchor today |
|---|---|
| witness | `ruleId`, pack id |
| specflow | `F#` `Q#` `S#` `A#` `T#` |
| lab | `data-part` `data-screen` `data-action` |
| murrmure | contract key |
| memory | fact / observation id |

Doctrine's core output is **not a document**. It is a URI scheme + a comment type.
A comment is `(anchor, text, author)`. One payload, five renderers: DOM node in an iframe, line
in a plan, step in a journey, rule card, contract. GitHub-PR pinpoint review, everywhere.

## Correction: plans are NOT just a decision list

GB wants the layered, structured, **precise** artifacts. What they must not be is **permanent**.
Controlled lifespan: when the build ships, the artifact is scratched — distilled into memory
and/or an ADR.

Map onto memory's own three layers:

| Memory layer | Planning equivalent | Lifetime |
|---|---|---|
| raw facts | code, tests, `journey.json` | permanent |
| **observations** (derived, disposable) | **spec / plan / tasks** | until the slice ships |
| mental models (operator state) | ADR, retained decisions | permanent |

memory's `AGENTS.md`: *"the derived layer, and why it is safe to throw away."* Plans are
observations — precise, regenerable from decisions + code, consolidated then dropped.

**Make it mechanical:** a plan artifact whose tasks are done and whose slice shipped is a witness
finding. Ephemerality enforced by something turning red, not by discipline.

## Drift: price it, don't prevent it

GB will do quick-and-dirty at review. A workflow forbidding it gets bypassed.

Exported `journey.json` = contract. Derived e2e fails when product moves. That failure is the
signal. Two legal responses:

1. back-port to the wireframe
2. **record a divergence with its reason**

Memory's donor rule verbatim: *"the burden of proof is on diverging, and a divergence goes in the
manifest with its reason."* Wireframe is the donor. Silent divergence is the only illegal move.

Reverse direction (product review finds wireframe had the better idea) = a comment anchored on
the screen, same primitive.

## Three intakes, one pipeline

The lab is **not** the sole specification system — refactor / API work never touches it.

| Work type | Intake | Produces |
|---|---|---|
| UI / product | wireframe lab | journey artifact + intent docs |
| refactor / API / infra | sillage decision program | decision brief + constraints |
| cross-space | murrmure meeting | directive + contract key |

All three feed: specflow phases → tasks → build → witness → consolidate to memory + ADR →
artifacts deleted.

Wireframe artifacts should resemble the end journey so translation is cheap.

## Correction 2: no archive tier

GB rejects `specs/tasks/`-style accumulation. An archive pruned by hand is deferred toil —
same promise as "I'll update the docs later". Memory's 29 task specs are the counter-example
GB does **not** want to repeat.

**Rule: nothing is archived. Everything is promoted or deleted.**

At slice close every durable thing has exactly one permanent home:

| Content | Promotion target |
|---|---|
| invariant | `manifest.yaml` |
| decision | ADR |
| behavior | test |
| gist / reason | memory |
| journey intent | `journey.json` + e2e |

Then the artifact is deleted. Deletion test: *can this go without losing anything unrecoverable?*
Something with no home = a finding (a promotion target is missing), not a reason to keep the file.
Promotion is a checklist at close, while context is hot — not a judgment call months later.

## The real gap: no central definition of artifact shape

GB: *"there's not a central place to define how they should be written… makes management
difficult."* This is doctrine's job and it is the piece missing.

Doctrine owns the **artifact catalog**: what types exist, what each is for, required shape,
lifetime, promotion target. **Not a document — a witness pack** that reads a space's artifacts
and fails on malformed, orphaned, or past-death-date. Every space invented its own convention
and nothing checks them; that is why management feels hard.

### Doctrine's deliverable, final shape

1. **artifact catalog** — enforced by a witness pack
2. **anchor grammar** — one URI scheme + one comment type
3. **shared tools** — witness, decide (sillage), lab

All three mechanical. Doctrine is not a markdown library.

## Correction 3: doctrine is stateless — a new space is needed

**Doctrine = standards + tools + skills. Stateless.** Cross-space epics do NOT live here.

New space (unnamed): the portfolio / program manager. Single focus. Uses doctrine tools.

| Layer | Holds | State |
|---|---|---|
| doctrine | standards, tools, skills | stateless |
| murrmure | transport, contracts, meetings | in-flight only |
| memory | facts, observations, models | storage |
| **PM space** | portfolio state, epics, what's next | **only stateful cross-space layer** |

### It must derive, not maintain

Most likely thing in the fleet to become the archive GB just rejected. A hand-written
"what's built / why / where we are" rots fastest — it summarises five moving targets.

So: run `witness orient` across spaces, `reflect` against every bank, read git, assemble the
portfolio view **on demand**.

### Its hand-held state = memory's mental models (already built, 019)

*"An operator's standing question with its last answer kept."* Staleness **computed, never
stored**. Explicitly not derived — survives `rebuildObservations`. Operator state.

"Where are we on journey work?" / "what blocks eve?" / "what did cloack decide about X?" are
standing questions. `refreshModel` re-answers them from the banks.

### "What's next" = the frontier model, lifted

`assess-agent-readiness` already has it: typed relationships, coherent slice, one completion
witness. Lift from within-repo to across-spaces.

### Templates

Definitions → doctrine (enforced by pack). Filled instances → PM space. Keeps the stateless line.

### Bank topology — DECIDED

One database, one file, many banks. Every space technically reaches every bank. PM space gets its
own bank **and** its `AGENTS.md` instructs it to check all banks.

**Memory is not connected to the spaces yet.** Critical path.

## Artifact death: placement, not enforcement

Not block/flag. **Gitignored dot-directories** + murrmure artifact dirs (already gitignored).
Working artifacts sit outside the codebase, so a cold agent cannot read them as truth and they
need no cleaning. Death by location, not by date.

Caveat: gitignored = lost on clone, invisible to other machines. Right for scratch, wrong for a
multi-month epic. Epics are committed **in the PM space**. Do not let epics drift into dot-dirs.

**Archive risk now sits on the PM space** — the one place accumulating committed, hand-written,
long-lived artifacts. Promote-or-delete applies hardest there or `specs/tasks/` is rebuilt under
a nicer name.

## Proposed sequence

1. **Connect memory to the spaces.** Doctrine standard, sibling to `murrmure-connection.md`:
   MCP config, bank naming, `reflect`-before-write / `retain`-on-decision in each `AGENTS.md`.
2. **Deploy witness to 2–3 spaces.** Slice 1 exists, mounted nowhere. Proves the pack model,
   gives the PM space something to `orient` over.
3. **Stand up the PM space.** Inputs now exist. Mental models, cross-space frontier, epics.
4. **Lab → doctrine + `journey.json` → e2e.** Independent; closes the product loop.
5. **Artifact catalog pack**, then **anchor grammar + comment surface** — derived from cases
   actually run by then.

Memory is first not because it is most interesting but because **it is the only one whose cost of
waiting compounds**: unconnected banks mean today's context is gone tomorrow, and 3–5 all assume
a populated bank.

## Revision: PM space first, memory connection as its first epic

GB's call, and it holds. Cross-space work runs through meetings; the memory connection touches
every space, so it needs a cross-space plan — the PM space's job. A PM space with no epic is
untestable; designing it against an imagined workload is how it goes wrong.

**Guard.** PM v0 is only the hand-held half — derive has no inputs yet (empty banks, witness
unmounted). Record explicitly that **v0's hand-held surface is provisional and must shrink** when
derive lands. Otherwise the archive is built on day one.

**Refinement — PM pilots on itself.** PM space is the *first* space connected to memory. It
proves the connection standard on its own bank before issuing directives to anyone else. Never
asks another space to do what it has not done.

Order: create PM space → connect its own bank → meeting → directives → other spaces.

**Placement.** PM skill is space-specific → lives in the PM space as a project skill. Doctrine
keeps skills many spaces use.

**Why this is a safe first epic:** low judgment, mechanical (MCP config, bank naming, one
`AGENTS.md` paragraph). If the ladder is awkward, that is learned on cheap work.

### Memory integration does not exist — murrmure must implement it

State today (verified): memory MCP server exists; **only the memory space wires it**
(`memory/.cursor/mcp.json`). No story for connecting a space.

Verified facts:
- `src/store/memories.ts` `ensureBank()` = `INSERT OR IGNORE INTO banks` → banks auto-create on retain
- `src/mcp/index.ts`: *"One process, one SQLite file, every bank in it. The bank is not a process
  argument. Tell the agent which bank to name."*
- `subjects.yaml` is per-bank in intent but a per-process `--subjects` arg
- memory **deliberately punts enforcement**: *"no `banks` tool and no access control… do not ask
  this process to enforce it."*

⇒ Today bank isolation rests on a sentence in an `AGENTS.md`. That is not isolation.
**Murrmure is the only component that knows space identity, so it is the only place that can
enforce it.** Hand-wiring `mcp.json` per space is wrong architecturally, not just ergonomically.

Three shapes for the meeting:

| Shape | What | Trade |
|---|---|---|
| **Provision** | `mrmr space apply` writes the memory block from a `space.yaml` declaration | cheap; bank still a trusted string |
| **Proxy** | murrmure-mcp exposes retain/recall/reflect, injects bank from space identity | space *cannot* name wrong bank; PM cross-space read = explicit grant; most work |
| **Host** | murrmure owns the memory process lifecycle | adds coupling, solves nothing extra |

Lean: **proxy is the end state, provision is the honest first slice.** Meeting decides, with
memory + murrmure + doctrine seated.

This is a real cross-space spec with genuine design risk → a good first epic for the PM.

Still wire PM's memory crudely now (6 lines) so the meeting itself gets retained. Thrown away
when the real integration lands.

### Invariant: the PM space is a pure consumer

Nothing points at it. Directives are self-contained (no shared context window), so a space acting
on one need not know the origin. The PM reads other banks read-only, from its side. Each space
knows its own bank name, not the PM's.

Its name appears in murrmure's space registry and as a directive origin — nowhere else. No
`AGENTS.md` in any other space mentions it.

Consequence: the PM can be renamed, rebuilt, or deleted without touching another space. Keep this
deliberately. It also makes naming low-stakes.

## Settled

- Sillage + Specflow → one implementation, in doctrine. Sillage is built; Specflow is spec only.
- UI / review tooling → doctrine.
- Lab → doctrine as a tool; project artifacts stay in product spaces.

## Open

- build order (see below)
- does "plan = decisions, steps derivable" hold at execution time? what is the leash?
- UI side of layer 7 (component API, states, tokens) — same anchors, or separate?

## Candidate build order

1. **anchor grammar** — small spec + package. Everything composes on it. Cheap.
2. **lab → doctrine** (`@doctrine/lab`), mounting product spaces, export carries anchors.
3. **`journey.json` → e2e generator** + witness `journey-spine` reads it. Closes proto↔product.
4. **sillage → doctrine** (`@doctrine/decide`), gains specflow's manifest + item IDs.
5. **comment surface** in lab-app, works on any anchored artifact.
6. **murrmure directive** carries anchors + comments.
