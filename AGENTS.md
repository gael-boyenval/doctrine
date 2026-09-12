# Doctrine

Shared Murrmure doctrine: coding principles, engineering practice, AI/agent conventions, tools, packages, views, and workflows used by other spaces.

This repo is the source of that shared contract. Shape is still forming — do not invent a full catalog here. Add skills, packages, and docs as they earn a home.

Shared skills live in `skills/`. Not `.cursor/skills/`, not `~/.cursor/skills/`. Other spaces opt in by name:

```bash
npx skills add <path-or-git-to-doctrine>/skills --skill memory-use --agent cursor
mkdir -p .cursor/skills
ln -sfn ../../.agents/skills/memory-use .cursor/skills/memory-use
```

No `-g`. The symlink is required, not optional: `skills add` writes to `.agents/skills/` and never wires up Cursor, even with `--agent cursor` and an existing `.cursor/skills/`. It still prints `copy → Cursor`. Verify with `ls -la .cursor/skills/` and look for the `l` mode bit — `ls .cursor/skills/memory-use/` succeeds against a plain directory too, so it cannot tell a link from a copy, and the CLI's success banner does not mean Cursor can see the skill.

**This repo does not install its own skill. It links to source:**

```bash
ln -sfn ../../skills/memory-use .cursor/skills/memory-use
```

Any space holding the source should do the same rather than installing a copy of a file it already has. A copy can drift from the thing it was copied from; a link cannot. That matters most here, because the author is the one reader who never sees the skill the way an agent sees it — this repo shipped nine revisions before anyone noticed it had never loaded its own file, which is how a version marker documented in `head -6` and an example id that no engine emits both survived into a live room.

Third step, not optional either: `memory-use` sets `disable-model-invocation: true`, so it loads only when named. Paste these lines into the consuming space's own `AGENTS.md` or an always-applied rule, or no agent there will ever reach the skill on its own:

```text
Memory is part of the job. The bank is `memory_bank` in `.mrmr/space/space.yaml`.
Read memory before deciding something that should already be decided.
Retain after a decision that should survive the session. Retire what is wrong.
The `memory-use` skill is the reference for how.
```

The skill repeats this block, but reaching it there requires already knowing to load the skill — which is the problem these lines solve. Install is where it has to happen.

After a catalog change, each consuming space **re-runs the `add` command above**. Do not use `npx skills update memory-use -p` — it reports `No installed skills found matching: memory-use` and there is no update path for a local source. `add` installs a copy; nothing invalidates it, so an unchanged install serves whatever text it was given on the day.

Re-adding is idempotent and the symlink survives it, so only the first line needs repeating. Check what you are actually running with `grep '^version:' .cursor/skills/memory-use/SKILL.md` and compare against this repo — a line count is not an identity, and neither is a line number: `version` moves whenever the folded `description` above it changes length.

Unpinned, the hub walks active spaces by `created_at`, takes the first one carrying a copy, and reads it once at boot and never again. Exactly one file on the machine is ever read; every other installed copy is documentation that can lie. So the de facto vocabulary owner is whichever space was created earliest, not this repo.

**A vocabulary edit is not live until the resolver-winning copy carries it *and* the daemon has restarted since.** Both halves are required, and the second is the one that gets forgotten. Editing here changes nothing on the wire. Getting the winner right changes nothing either, because the read is in the past: the daemon consumed the file at boot and will not look again. So between one restart and the next, every edit to that file is invisible no matter how many copies agree.

Put the winner right by one of:

- copy this file over the winner's, or re-add in that space, or
- set `MURRMURE_MEMORY_SUBJECTS` to this repo's copy, which short-circuits resolution so no installed copy is a boot candidate.

Then restart. Assume none of it. Check before you edit, and never infer liveness from copies agreeing — six identical copies prove uniformity on disk and say nothing about what the running process holds. That inference is exactly how a stale enum survived a morning of audits that all passed.

The failure when it is not live is not graceful. A write naming one unknown subject alongside one valid subject returns `status: ok` and silently drops the unknown one, so the cost is mislabelled rows rather than a refusal you would notice. Worse is a name that resolves in both vocabularies with different definitions: nothing rejects, nothing warns, and rows land under a meaning the skill text says excludes them.

If you take the pin branch, verify the path first — the variable is used unvalidated and a bad path yields an empty vocabulary that rejects every subject on every space:

```bash
P=<path-to-doctrine>/skills/memory-use/subjects.yaml
test -f "$P" && echo "OK $(grep -c '^- name:' "$P") names"
```

Prefer the copy branch. It has no typo hazard, and it is the branch that has actually been exercised.

Murrmure space: Doctrine (`spc_01M0S6ZG5RXJ2T43SNC8S92JS2`). Config: `.mrmr/space/`.
