# Doctrine

Shared Murrmure doctrine: coding principles, engineering practice, AI/agent conventions, tools, packages, views, and workflows used by every other space.

This repo is the source of that shared contract. Shape is still forming — do not invent a full catalog here. Add skills, packages, and docs as they earn a home.

Shared skills live in `skills/`. Not `.cursor/skills/`, not `~/.cursor/skills/`. Other spaces opt in by name:

```bash
npx skills add <path-or-git-to-doctrine>/skills --skill memory-use --agent cursor
```

No `-g`. After a catalog change, each consuming space runs `npx skills update memory-use -p` (re-add the same source if update no-ops on a local path).

Murrmure space: Doctrine (`spc_01M0S6ZG5RXJ2T43SNC8S92JS2`). Config: `.mrmr/space/`.
