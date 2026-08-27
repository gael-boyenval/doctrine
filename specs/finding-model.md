# Finding model

Normalized machine contract between L0 parsers, L1 adapters, composite rules, and render.

## Finding

```typescript
interface Finding {
  ruleId: string;
  claim: string;
  why: string;
  smell: string;
  howToFix: string;
  trace: string;
  tier: number;
  severity: "error" | "warn" | "info";
  sources: string[];
  // optional metadata — not shown on default depth-0 cards
  adapterId?: string;
  packId?: string;
  location?: { file?: string; line?: number; column?: number };
  replay?: ReplayEvidence;      // offline reasoning without re-running gate (Ombre donor)
  contrast?: { expected: string; actual: string }; // shape mismatch on card (bot-extract-contract)
  whyUri?: string;              // manifest INV-*, task spec, ADR — L4 on demand (Memory donor)
}

interface ReplayEvidence {
  evalJson?: { error?: string; selector?: string; matched_by?: string };
  pageUrl?: string;
  evalScripts?: string[];     // e.g. ["evals/tag-picture.js"]
}
```

## WitnessRun

JSON output root (`witness gate --json <path>`):

```typescript
interface WitnessRun {
  witness: string;           // pack id or "orchestrator"
  command: string;           // argv replay string
  profile: string;
  status: "pass" | "fail" | "error";
  findingCount: number;
  findings: Finding[];
  session?: {
    scope: Scope;
    humanCap: number;        // max cards on stderr/stdout (default 5)
    humanTruncated: number;  // findings hidden from human surface only
    stale: string[];         // paths/packs not re-checked
    frontier?: FrontierSlice[];
  };
  legacyStdout?: { format: string; lines: string[] }; // parser-boundary testing only
}
```

## Scope

```typescript
interface Scope {
  pack?: string;
  rule?: string;
  path?: string;             // glob or directory
  section?: string;          // manifest section id (e.g. dependency-graph)
  since?: string;            // git ref for affected-only
  tierMax?: number;
}
```

## FrontierSlice

When failures exceed cap, orchestrator groups into bounded slices (one completion witness each):

```typescript
interface FrontierSlice {
  id: string;
  headline: string;
  ruleIds: string[];
  witness: string;           // scoped re-run command
  dependsOn?: string[];      // slice ids that must pass first
}
```

## Severity semantics

- `error` — blocks gate; agent must not treat work as complete.
- `warn` — reported; gate policy per pack (`failOnWarn`).
- `info` — orient-only; never in default tier-0 gate unless pack opts in.

## Sources

`sources[]` entries are opaque to the card renderer. Convention:

- file paths relative to repo root
- parser labels: `depcruise`, `eslint`, `text-compare`, `glob-scan`, `manifest-scan`, `source-ast`, `vitest`
- probe paths for self-test negatives (e.g. `scripts/_profile-honesty/negatives/*.bad.json`)
