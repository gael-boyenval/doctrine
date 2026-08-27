# Rule card schema

Frozen agent-facing surface. All witness output — parsers, adapters, composite rules — must render through this schema.

## Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `ruleId` | string | yes | Stable rule identifier (e.g. `DOC-SYNC-KNOWN-GAPS`, `DE-1.2 / second-dialect`) |
| `claim` | string | yes | Short normative statement the rule enforces |
| `why` | string | yes | Rationale — why the rule exists |
| `smell` | string | yes | What was observed wrong (symptom) |
| `howToFix` | string | yes | Actionable repair guidance, or URI (`recipe:`, `skill:`) |
| `trace` | string | yes | Command to re-run this check in isolation |
| `tier` | integer | yes | Tier roster index (0 = default gate) |
| `severity` | enum | yes | `error` \| `warn` \| `info` |
| `sources` | string[] | yes | Paths, probes, or parser labels that produced the finding |
| `whyUri` | string | no | URI to L4 corpus: `manifest:invariants/<id>`, `specs/tasks/`, ADR, `recipe:` |

## Legacy aliases (parser boundary only)

Parsers may accept legacy stderr formats and map at emit time:

| Legacy | Canonical |
|--------|-----------|
| `Rule` | `ruleId` |
| `What` | `smell` |
| `Why` | `why` |
| `Use` | `howToFix` |
| `Rerun` | `trace` |

Aliases must not appear in stored findings or JSON output.

## Example

From G-workspace `profile-honesty` donor:

```json
{
  "ruleId": "DE-1.2 / second-dialect",
  "claim": "DE-1.2 / second-dialect",
  "smell": "second-dialect.bad.json references a non-postgres dialect",
  "why": "A second dialect splits the ledger and breaks PGlite/Neon parity.",
  "howToFix": "Keep a single postgresql dialect + drizzle/ ledger.",
  "trace": "pnpm check:profiles",
  "tier": 0,
  "severity": "error",
  "sources": ["scripts/_profile-honesty/negatives/second-dialect.bad.json"]
}
```

## Rendering

### L2 action card (default human stderr)

On `gate` fail, each card must be **L2-complete** — agent fixes without re-running gate:

| Field | On L2 stderr | Notes |
|-------|--------------|-------|
| `ruleId` | yes | |
| `claim` | yes | normative statement |
| `smell` | yes | what went wrong at this hit |
| `why` | yes | **1–2 sentences inlined** — never defer rationale to grep/AGENTS.md |
| `whyUri` | if deep exists | manifest `INV-*`, `specs/tasks/NNN-*.md`, ADR — agent pulls L4 only when needed |
| `howToFix` | yes | inline decision tree or ordered steps — not bare `read ADR-…` |
| `trace` | yes | scoped to hit path |
| `sources` | omit or minimal | full list in JSON + L3 `explain` |

Cap limits **how many cards** appear (frontier dequeue), not field completeness on each card.

### Channels

- Human channel: L2 profile per card ([agent-session-protocol](./agent-session-protocol.md) L1–L4 ladder).
- Machine channel: full `Finding` per [finding-model.md](./finding-model.md) — uncapped in `--json`.
- L3/L4: `witness explain <ruleId>` → `why`, examples, URIs; corpus loaded only from URI.
- Manifest-backed rules: `whyUri: manifest:invariants/<id>` required on L2 card (Memory donor).
