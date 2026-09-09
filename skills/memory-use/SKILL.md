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

**Orient.** Cold start. Get a picture, not rows.

```json
reflect({
  "bank": "checkout",
  "query": "What is this space and where is it heading?",
  "subjects": ["identity", "product", "goals"]
})
```

**Before a change.** About to touch payments. Combined model, then act.

```json
reflect({
  "bank": "checkout",
  "query": "What should I do about moving payments?",
  "subjects": ["architecture", "placement", "history"]
})
```

**Hunt, then trail.** Need the path. Rows first; if empty, explore, then leave the answer.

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
  "content": "Card charges live in billing/ in this space. Payment webhooks live in the ledger space, not here.",
  "context": "finding: while locating payments",
  "subjects": ["architecture", "placement"]
})
```

**Research, then model.** Look it up. Cite the source. Later, combine sources into a picture. Do not retain the reflect prose.

```json
retain({
  "bank": "checkout",
  "content": "Cookie SameSite defaults to Lax. Cross-site checkout callbacks need SameSite=None; Secure.",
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

**Clean.** Picture looks stale. Get the row, retire it. If a prior call is dead, retain the reversal.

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
  "content": "We no longer use a separate payment queue. Charges go through billing/ in-process.",
  "context": "reversal",
  "subjects": ["history", "architecture"]
})
```

### Don't

Gap, not the answer:

```json
retain({
  "bank": "checkout",
  "content": "I don't know where payments live.",
  "subjects": ["architecture"]
})
```

Short-lived / mixed write:

```json
retain({
  "bank": "checkout",
  "content": "Finished the ticket. This space is for checkout. Next: rewrite billing. Found a flake on signup.",
  "subjects": ["identity", "goals", "product"]
})
```

Invented subject; end-user as a tag; research with no cite:

```json
retain({
  "bank": "checkout",
  "content": "Shoppers are called members. SameSite defaults to Lax.",
  "tags": ["persona:shopper"],
  "subjects": ["checkout", "research"]
})
```

Retain of reflect output (stale copy of the model):

```json
retain({
  "bank": "checkout",
  "content": "<paste of the reflect answer about payments>",
  "context": "decision",
  "subjects": ["architecture"]
})
```

Also don't: skip the read and re-ask a standing fact; wait to be told “save that”; `recall` a pile and self-summarize when `reflect` would do it; `reflect` when you needed the row; treat an empty `reflect` as knowledge.

