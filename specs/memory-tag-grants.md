---
title: Memory Hub — tag grants and subjects handbook
status: request to Murrmure
authority: memory engine (links below). Hub owns grants and process argv; engine does not.
---

# Memory Hub — tag grants and subjects handbook

Ask: Hub (1) enforces which **tags** a space may use, and (2) starts memory with the shared **subjects** handbook so retain validates names.

Engine already stores tags/subjects and filters/tilts. It does **not** check tag grants. `--subjects` is optional argv; without it, subjects are free strings.

## Two axes (do not mix)

| | Tags | Subjects |
|---|---|---|
| Job | Visibility (permission) | Ranking tilt |
| Closed list | Space **grant** (`memory_tags`) | Handbook file (`subjects.yaml`) |
| None / omit | Unscoped = **shared** | No subject arm (un-tilted rank) |
| Invented by the model | Forbidden | Unknown names dropped or retain fails when handbook loaded |

Do not put subject names in `space.yaml` as tags.

## What exists today

- `space.yaml` has `memory_bank` only.
- MCP: `retain.tags` / `retain.subjects`; reads take `TagFilter` and optional `subjects`.
- Hub forwards agent-supplied tags and subjects. No allowlist. Memory process often started **without** `--subjects`.

## What to build

### A. Tag grants

1. Declare grants on the space (sibling of `memory_bank`):

   ```yaml
   memory_bank: doctrine
   memory_tags:
     - project:atlas
   ```

   Persist as inbound `{ bank, tags[] }` per space.

2. **On `retain`:** only tags in that grant. Reject or strip unknown names. Omit tags still means unscoped/shared.

3. **On `recall` / `reflect` / `recent`:** Hub applies the space’s grant as the visibility filter (or intersects with what the agent asked). Do not pass an empty `tags: []` as “no filter” — empty list is the empty scope. Omit the filter only when the grant is “all scopes.”

4. **Writes** stay on `memory_bank` unless a later grant says otherwise.

5. No tag handbook. No `--tags` file.

### B. Subjects handbook path

Shared core lives in the **memory-use** skill (doctrine catalog). Stable relative path:

```text
skills/memory-use/subjects.yaml
```

After `npx skills add … --skill memory-use`, the copy is beside `SKILL.md` (same filename). One process, one `--subjects` — all spaces share this core.

1. Declare or resolve the handbook path on the space, sibling of `memory_bank`, e.g.

   ```yaml
   memory_subjects: skills/memory-use/subjects.yaml
   ```

   Path is space-relative (skill install location). Hub may also default to `{space_root}/…/memory-use/subjects.yaml` if the field is omitted but the skill is installed.

2. **Co-start** memory with `--subjects <absolute path to that file>`. See engine spawn recipe.

3. With the handbook loaded, `retain.subjects` is **required** and must be names from that file. Unknown names: engine `ignoredSubjects` / validation. Hub should not invent names.

4. Restart the memory process after the handbook changes (engine rule).

## Engine links (normative)

| What | Where |
|---|---|
| Tags: why vs banks, unscoped = shared, empty list ≠ no filter | `memory/specs/tasks/010-tags-and-the-scope-a-fact-is-visible-in.md` |
| `TagFilter`, `any`/`all`/`exact`, `untagged` | `memory/src/core/tags.ts` |
| `--subjects` argv; retain required when loaded; wire tags + subjects | `memory/specs/integration/murrmure.md` §1 (spawn), §2, §5, §6 (`memory_tags`) |
| Subjects are not tags | `memory/specs/tasks/028-subjects-as-a-fifth-arm.md` |
| Handbook source (shared core) | `doctrine/skills/memory-use/subjects.yaml` |

## Out of scope for this slice

- Cross-bank union (multiple `bank` calls).
- Per-space extra subject names (deferred).
