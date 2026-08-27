# Witness runtime

`@doctrine/witness` package — hosted parsers, rule engine, pack loader, card renderer.

## Modules

| Module | Role |
|--------|------|
| `run-tier` | Orchestrator: gate/review, scope flags, tier ladder |
| `parsers/*` | eslint, tsc, depcruise, revved, vitest, turbo, sqlite, custom JSON |
| `rules/*` | Composite evaluators over normalized findings |
| `packs/*` | Versioned rule bundles |
| `render` | Finding → card stream (human + JSON) |
| `merge-config` | profile + pack pins + repo overrides |

## CLI

```
witness orient [--json <path>]
witness explain <ruleId>          # L3 rule deep — no parsers, no prior gate fail
witness pack <id> --list          # pre-write rule catalog (read-only)
witness rules --pack <id>       # alias for pack --list (G-workspace / Lueur structure:rules)
witness dossier <ruleId> [--path <glob>]  # L3 bundle
witness gate [scope flags] [--json <path>]
witness check [scope flags] [--json <path>]   # gate + review per tierRoster
witness frontier [--json <path>]              # slice queue when many failures
```

### Scope flags

| Flag | Effect |
|------|--------|
| `--pack <id>` | Single pack |
| `--rule <ruleId>` | Single rule |
| `--path <glob>` | Path filter |
| `--section <id>` | Manifest section (census bundle) |
| `--since <ref>` | Git-affected scope |
| `--tier-max <n>` | Cap tier ladder |

### Gate vs review

- **Gate** — tierRoster only (default `[0]`). Blocks agent completion. Target <30s on tier-0.
- **Review** — tierRoster + higher tiers when explicitly requested. Never implicit on cold start.

One strict command per analyzer; no shell chaining inside parsers.

## Tier ladder

| Tier | Default gate | Examples |
|------|--------------|----------|
| 0 | yes | depcruise, path policy, doc-sync, profile-honesty, eslint/tsc/vitest unit |
| 1 | no | repo adapters (MRMR-*), turbo affected, docs-proof vitest, bot-extract |
| 2 | no | Playwright e2e, browser smoke |

Register tier-1+ via manifest `adapters[]`; same card output shape.

### Orient sample output (tier labels)

```json
{
  "profile": "postgres-hosted",
  "packPins": ["profile-honesty", "profile-slots", "journey-spine"],
  "tierRoster": [0],
  "checks": [
    { "id": "test:e2e:shape", "pack": "journey-spine", "tier": 0, "label": "journey shape (no browser)" },
    { "id": "test:e2e", "pack": null, "tier": 2, "label": "Playwright runtime (opt-in)" },
    { "id": "monorepo-affected", "adapter": "adapter.monorepo-affected-tier0", "tier": 1 }
  ]
}
```

## KPIs

- Tier-0 orient: <30s, no heavy parsers
- Tier-0 gate: project-defined budget (Lueur target: single-digit seconds for scoped runs)
- Human card cap: 5 findings per default stderr surface; `--json` uncapped (see [agent-session-protocol.md](./agent-session-protocol.md))
- Dual channel: human cards on stderr/stdout; machine `WitnessRun` on `--json`

## Orchestration flow

1. `merge-config` — load manifest v1 + pack pins + env profile
2. Resolve scope — filter adapters/parsers
3. Run adapters in parallel where independent
4. Normalize to `Finding[]`
5. Evaluate composite rules
6. Apply severity + tier filter
7. `render` — cap, frontier grouping, emit

## Relationship to assess-agent-readiness

End state: skill becomes orient + frontier + recipe pointers. Deterministic criteria live in packs. Skill retains: profile picker, procedural gaps, dispute-time doctrine retrieval.

## Relationship to agent session

Runtime implements check surfaces; session loop defined in [agent-session-protocol.md](./agent-session-protocol.md).
