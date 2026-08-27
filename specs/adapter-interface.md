# Adapter interface

Repo-local witnesses that are not yet generalized into doctrine packs.

## Registration

```yaml
# manifest.yaml
adapters:
  - adapterId: adapter.run-scratch-root
    script: scripts/check-run-scratch-paths.mjs
    tier: 0
    severity: error
    pack: null              # inline until generalized
    ruleIds: [MRMR-RUN-SCRATCH-ROOT]
```

## Adapter descriptor

```typescript
interface AdapterDescriptor {
  adapterId: string;        // stable id, e.g. adapter.two-file-body-parity
  script?: string;          // repo script path
  parser?: string;          // built-in parser id, e.g. parsers/vitest
  tier: number;
  severity: "error" | "warn" | "info";
  ruleIds: string[];        // one or more (wildcard suffix for families)
  manifestPaths?: string[]; // keys into manifest.paths
  sources: string[];        // default source labels
  stayRepo: boolean;        // true = not promoted to pack yet
}
```

## Adapter contract

Adapters must:

1. Accept scope via env or argv (`WITNESS_SCOPE_PATH`, `--path`, etc.)
2. Emit findings as JSON on stdout when `--json` passed, or legacy stderr mapped at boundary
3. Exit 0 pass, 1 fail, 2+ tool error
4. Produce cards conforming to [rule-card-schema.md](./rule-card-schema.md)

### Severity overrides

Adapters with warn/strict splits expose manifest knobs or CLI flags:

| Adapter | Default | Strict mode |
|---------|---------|-------------|
| `adapter.tracker-path-refs` | `severity: warn` (exit 0 on drift) | `manifest.doc_tracker_strict: true` or `witness gate --strict` maps script `--strict` → `severity: error` |

## Murrmure donor map

| adapterId | script | ruleId(s) | tier | sources | L0 |
|-----------|--------|-----------|------|---------|-----|
| `adapter.two-file-body-parity` | `check-known-gaps.mjs` | `DOC-SYNC-KNOWN-GAPS` | 0 | text-compare | custom |
| `adapter.tracker-path-refs` | `check-doc-tracker.mjs` | `DOC-SYNC-TRACKER-REF` | 0 | glob-scan | custom; default `severity: warn` (non-strict exits 0) |
| `adapter.tutorial-fence-parity` | `check-fdk-docs.mjs` | `DOC-SYNC-FDK-ZERO` | 0 | glob-scan | custom |
| `adapter.legacy-path-guard` | `check-clean-state.mjs` | `HYGIENE-CLEAN-STATE-*` | 0 | glob-scan | custom |
| `adapter.manifest-removal-scan` | `check-removal-matrix.mjs` | `HYGIENE-REMOVAL-*` | 0 | manifest-scan | custom |
| `adapter.run-scratch-root` | `check-run-scratch-paths.mjs` | `MRMR-RUN-SCRATCH-ROOT` | 1 | glob-scan | stay repo |
| `adapter.nested-call-return` | `check-nested-call-return.mjs` | `MRMR-STEP-NESTED-RETURN` | 1 | source-ast | stay repo |
| `adapter.docs-proof-fixtures` | vitest `docs-proof` | `DOC-SYNC-TUTORIAL-FIXTURE` | 1 | vitest | parsers/vitest |

## Tier-0 adapters (Ombre `bot-space-tier0` pack)

Static/config checks — no live browser:

| adapterId | ruleId prefix | tier |
|-----------|---------------|------|
| `adapter.migration-chain` | `BOT-MIGRATION-*` | 0 |
| `adapter.project-root-marker` | `BOT-ROOT-*` | 0 |
| `adapter.browser-config-sync` | `BOT-CONFIG-*` | 0 |

## Tier-1 adapters (`bot-extract-contract` pack)

Offline eval contract — JSON/HTML fixtures, no headed browser:

| adapterId | ruleId prefix | tier |
|-----------|---------------|------|
| `adapter.bot-extract-eval` | `BOT-EXTRACT-*` | 1 |

Example scoped gate: `witness gate --rule BOT-EXTRACT-TAG-PICTURE --path evals/tag-picture.js`

## Tier-2 interface

Live browser / headed smoke only:

```typescript
interface Tier2Adapter extends AdapterDescriptor {
  tier: 2;
  requires: string[];       // env flags, running services, headed browser
  timeoutMs: number;
  neverDefaultGate: true;
}
```

Examples: `adapter.playwright-headed`, `adapter.browser-live-smoke`, `adapter.extract-headed-verify`.

## Promotion path

1. Adapter proves stable across two repos with same ruleId semantics
2. Move script logic into `packs/<id>/` or `parsers/*`
3. Remove manifest `adapters[]` entry; add `packPins` entry
4. Keep `adapterId` as alias for one release

## Overlap policy

Shared emitters (e.g. `authority-mechanical` decision-record validators) feed one pack rule surface. Repo scripts must not duplicate card shapes — import shared emitter or register as thin wrapper.

`authority-mechanical` validates decision-index surfaces (`DESK-PD-*`, `DESK-DWL-*`, `DESK-AUTHORITY-FIXTURE`). `doc-sync` validates doc-tracker surfaces (`DOC-SYNC-*`). Zero ruleId overlap; shared renderer only.
