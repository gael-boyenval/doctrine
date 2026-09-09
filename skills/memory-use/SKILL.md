---
name: memory-use
description: >-
  Use Murrmure memory tools (retain, recall, reflect, recent, retire) against
  this space's bank. Use when a Murrmure space has memory_bank, or when retaining
  or recalling decisions across sessions.
disable-model-invocation: true
---

# Memory use

Read `memory_bank` from `.mrmr/space/space.yaml`.

Each `bank` is a separate memory. A call never mixes banks. Default: pass this space's `memory_bank`. Read another bank only when `AGENTS.md` names it. Write to this space's bank unless `AGENTS.md` says otherwise.

Using this bank is part of the job, not a side task. Read, retain, and retire without being asked. Do it as this skill says.

Memory is so a cold agent reaches standing knowledge faster. When you have a question that should already have an answer, read first. If nothing is there, go get it — operator, research, or exploration — then `retain` what you found. Retain the answer, not the gap.

When a retained fact is wrong or superseded, `retire` it. Keep it clean. Keep it current.

## How to use

Before changing something that should already have been decided, read memory. `reflect` is the picture (summary, stance, mental model). `recall` is the rows. Prefer `reflect`. Use `recall` when you need a specific fact — to cite, check, or `retire`. On those reads, pass the `subjects` that match the question (often more than one). Omit only if the question has no concern.

After a decision that should survive this chat: `retain` it. Write a short passage, not the transcript. Extraction will split it into facts. Those facts all inherit this write's subjects.

When a retained fact is wrong or superseded: `retire` it.

Do not retain information that is too short-lived. Examples: a task just completed, a plan still in motion, session notes.

## Subjects

Pick `subjects` from [`subjects.yaml`](subjects.yaml) beside this skill. Do not invent names. Prefer more than one subject. A fact usually sits on several axes. Use one name only when it truly fits just one.

Subjects are a semantic layer, not partitions. They do not create hard boundaries. That is on purpose: they precise a fact, they do not separate it from others.

## Tags

`tags` are visibility, not ranking. Not subjects. A fact lives in one bank and can carry **many** tags — `retain.tags` is a list; send several at once when more than one scope should see the row.

For now, tags are only:

- **persona** — a specialist agent (QA, designer, …), not an end-user (`ontology`)
- **action** — a step in the work (what is being done)

**Names:** lowercase, hyphens, prefix required.

| kind | form | example |
|---|---|---|
| persona | `persona:<id>` | `persona:qa` |
| action | `action:<verb-object>` | `action:test-user-journey` |

No spaces. Do not invent prefixes. Combine when both apply. Omit tags when the fact is for the whole space (unscoped = shared). Do not reuse subject names.

## Context

`context` is optional framing on `retain`. The engine shows it to the extractor and stores it on every fact from that write. It does not filter recall.

One line: **kind**, optionally **what you were in the middle of**. Not the story. Not tags. Not subjects. The finding stays in `content`.

| kind | when |
|---|---|
| `decision` | a call that should stick |
| `finding` | something learned while doing the work |
| `reversal` | we no longer hold a prior call |
| `goal-short` | a near-horizon objective |
| `goal-long` | a far-horizon objective |
| `research` | a sourced finding; occasion **is** the cite |

Form: `kind` or `kind: short occasion`. Empty is fine, except `research` (source required) and goals (`goal-short` or `goal-long`).

```text
goal-short: Q4 checkout
finding: while test-user-journey
decision
research: https://example.com/rfc
research: docs/auth.md
```

## Examples

`bank` is this space's `memory_bank`. Stories use `checkout`.

`retain` takes a **passage**, not one sentence. The engine splits it into atoms. Every atom inherits this write's subjects, tags, and context — so the whole passage must belong on those axes. Do not paste a transcript. Do not mix a mission, a bug, and a goal in one write.

**Orient.** Cold start. You need a mental model of the job, not a pile of rows. `reflect` combines identity, product, and goals into one picture so you start on the current work instead of asking “what is this repo.”

```json
reflect({
  "bank": "checkout",
  "query": "What is this space and where is it heading?",
  "subjects": ["identity", "product", "goals"]
})
```

**Before a change.** About to move payments. `reflect` folds architecture, placement, and history: where it lives, what we already refused. You act from that stance. `recall` here would dump paths and old decisions without saying what to do.

```json
reflect({
  "bank": "checkout",
  "query": "What should I do about moving payments?",
  "subjects": ["architecture", "placement", "history"]
})
```

**Hunt, then trail.** You need the actual location. `recall` is right: you want rows, not a summary. Empty means go get it (explore), then `retain` a passage the extractor can split — here vs there, what lives in the tree, what not to add.

```json
recall({
  "bank": "checkout",
  "query": "Where do payments live?",
  "subjects": ["architecture", "placement"]
})
```

Empty. After exploration:

```json
retain({
  "bank": "checkout",
  "content": "Card charges live in this space under billing/: authorize, capture, and refund all go through that package. HTTP handlers are in billing/api. Payment-provider webhooks are not this space's job — they belong to the ledger space. Do not add webhook routes here. Refunds that need ledger state call ledger over the internal API; they do not reach into ledger's tree.",
  "context": "finding: while locating payments",
  "subjects": ["architecture", "placement"]
})
```

Why this is a good write: several facts (tree, handlers, other space, a non-goal), all on architecture+placement. Next cold agent `reflect`s and already has the model. The gap (“I don’t know”) would have been a useless atom.

**Names.** Operator settled what we call people. One passage, ontology+product: entities, labels, what is not in the model. Next agent stops inventing “user” / “shopper” in copy and code.

```json
retain({
  "bank": "checkout",
  "content": "End users of checkout are members, not users or shoppers, in product copy and in code. A member has a cart and places an order. The payment provider is not a member. Coding-agent seats (QA, designer) are not domain entities — they are not part of this ontology.",
  "context": "decision",
  "subjects": ["ontology", "product"]
})
```

**Goal.** A current stream needs a horizon. `context` carries short vs long. The passage can name what is in and what is out so extraction gets both the aim and the non-scope. Retire when the horizon passes.

```json
retain({
  "bank": "checkout",
  "content": "Short-term: ship guest checkout without account creation by the end of Q4. That is the current stream. The wallet rewrite is a long-term goal and is not this quarter's scope. Do not pull wallet work into Q4 guest checkout.",
  "context": "goal-short: Q4 guest checkout",
  "subjects": ["goals", "product"]
})
```

**Preference.** How to work with this operator. Not tools, not skills. Retain once so every later chat does not re-learn it.

```json
retain({
  "bank": "checkout",
  "content": "The operator wants a recommendation, not a menu of options. Do not list alternatives unless asked. Think out loud only when a trade-off is real. Prefer a short answer, then the work.",
  "context": "decision",
  "subjects": ["preference"]
})
```

**Research, then model.** You looked it up. Finding stays in `content`; cite in `context`. Write enough that extraction can split default vs this product's exception. Later `reflect` builds a belief from several sources. Do not retain the reflect prose — that would freeze a stale copy of the model.

```json
retain({
  "bank": "checkout",
  "content": "Set-Cookie SameSite defaults to Lax. Lax sends the cookie on top-level GET navigations, not on cross-site POST. Checkout's PSP callback is a cross-site POST, so Lax drops the session cookie on that request. That callback needs SameSite=None and Secure. Do not set SameSite=None on the first-party session cookie used by checkout pages.",
  "context": "research: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie/SameSite",
  "subjects": ["research", "architecture"]
})
```

```json
reflect({
  "bank": "checkout",
  "query": "What do we believe about cookies on checkout?",
  "subjects": ["research", "architecture", "product"]
})
```

**Scoped write.** A flake is for the QA seat on this action, not the whole space. Tags are visibility. The passage is still a real finding, not “I ran the test.”

```json
retain({
  "bank": "checkout",
  "content": "Guest checkout signup flakes when the member already has an email in the PSP test vault: the UI shows success, the order is missing. Re-run is not enough — clear the vault email before the journey. This is not a product copy issue.",
  "context": "finding: while test-user-journey",
  "tags": ["persona:qa", "action:test-user-journey"],
  "subjects": ["product", "process"]
})
```

**Clean.** `reflect` on goals looks stale. You cannot retire a summary — `recall` the row, then `retire`. If a prior call is dead, retain a reversal as a passage: what we stopped, why, what to do instead.

```json
reflect({
  "bank": "checkout",
  "query": "What are we aiming at for checkout?",
  "subjects": ["goals"]
})
```

```json
recall({
  "bank": "checkout",
  "query": "ship flags by June",
  "subjects": ["goals"]
})
```

```json
retire({
  "bank": "checkout",
  "id": "fct_01EXAMPLE",
  "reason": "Horizon passed. June flags goal is no longer current."
})
```

```json
retain({
  "bank": "checkout",
  "content": "We no longer use a separate payment queue. That path was tried; it added lag and double-charge risk. Charges now go through billing/ in-process. Do not revive the queue worker or enqueue charge jobs.",
  "context": "reversal",
  "subjects": ["history", "architecture"]
})
```

### Don't

Gap, not the answer. Extraction would store “we don’t know.” Next `reflect` is worse.

```json
retain({
  "bank": "checkout",
  "content": "I don't know where payments live.",
  "subjects": ["architecture"]
})
```

Short-lived mixed with standing facts. Every atom inherits identity+goals+product. The ticket, the mission, and a flake would all rank on all three.

```json
retain({
  "bank": "checkout",
  "content": "Finished the ticket. This space is for checkout. Next: rewrite billing. Found a flake on signup.",
  "subjects": ["identity", "goals", "product"]
})
```

Invented subject `checkout`; end-user as `persona:shopper` (that is ontology); research with no cite.

```json
retain({
  "bank": "checkout",
  "content": "Shoppers are called members. SameSite defaults to Lax.",
  "tags": ["persona:shopper"],
  "subjects": ["checkout", "research"]
})
```

Retain of reflect output. Freezes a summary that will drift. Reflect again next time.

```json
retain({
  "bank": "checkout",
  "content": "<paste of the reflect answer about payments>",
  "context": "decision",
  "subjects": ["architecture"]
})
```

Also don't: skip the read and re-ask a standing fact; wait to be told “save that”; `recall` a pile and self-summarize when `reflect` would do it; `reflect` when you needed the row; treat an empty `reflect` as knowledge.

