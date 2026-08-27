# Doctrine witness specs

Meeting output from agent-readiness toolkit convergence (`ses_01M10VQ3HH5E4S5MHCT8MWB3KE`).

**Status:** slice 1 implemented (see [VALIDATION.md](./VALIDATION.md)).

`@doctrine/witness` is one catalog entry in Doctrine. Skills, standards packages, cookbooks, and ADRs are siblings; witness references them by stable ID.

| Spec | Scope |
|------|-------|
| [witness-runtime.md](./witness-runtime.md) | CLI, tiers, orchestration, gate/review |
| [finding-model.md](./finding-model.md) | Normalized `Finding` type |
| [rule-card-schema.md](./rule-card-schema.md) | Frozen agent-facing card fields |
| [rule-pack-format.md](./rule-pack-format.md) | Pack anatomy, composite rules |
| [manifest-v1.md](./manifest-v1.md) | L1 mount contract |
| [adapter-interface.md](./adapter-interface.md) | Repo-local witness registration |
| [migration-playbook.md](./migration-playbook.md) | Donor → pack rollout order |
| [agent-session-protocol.md](./agent-session-protocol.md) | Cold start, progressive disclosure, anti-loop |
| [VALIDATION.md](./VALIDATION.md) | Ready-to-build gate + seat review matrix |
