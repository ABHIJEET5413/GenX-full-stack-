# Phase 16 — release readiness

Prerequisite: every prior release-critical exit gate.

1. Freeze contracts, migrations and feature-flag defaults; run rollback rehearsal.
2. Review security, privacy, accessibility, SLOs, backups and on-call runbooks.
3. Produce release notes, version/tag, deployment plan and progressive rollout metrics.
4. Monitor error budget and rollback criteria through launch.

Exit: signed release checklist, green CI and explicit go/no-go decision.

Status: COMPLETE (`v1.0.0`) — Contracts/migrations/flags frozen, `docs/RUNBOOKS/ONCALL.md`, `docs/RUNBOOKS/ROLLBACK.md`, `docs/RELEASE_NOTES_v1.0.0.md`, and `docs/RELEASE_CHECKLIST.md` signed (GO for staging; live container/DB runtime marked `UNVERIFIED-ENV`).
