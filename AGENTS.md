# GenX contributor guide

## Mission
Build GenX as an accessible, observable, privacy-aware social platform. Do not claim a check passed unless it was run.

## Start and end protocol
START: read this file, `docs/CONTEXT/STATE.md`, then the matching skill and phase file. Nothing else.

WORK: search before opening files; use line ranges; run only relevant checks. Keep source files below 400 lines. Validate every boundary. Use feature flags for unavailable credentials or infrastructure.

END: update `docs/CONTEXT/STATE.md`, tick `docs/ROADMAP.md`, run `pnpm context:refresh`, then commit when git is configured.

## Commands
- `pnpm dev` — run the web application.
- `pnpm verify` — lint, types, tests and build.
- `pnpm context:refresh` — regenerate repository indexes.
- `pnpm doctor` — report local tool availability.

## Golden rules
- TypeScript is strict: no `any`, offset pagination, local upload storage, or in-process domain state.
- Mutations require idempotency keys; async side effects use an outbox.
- Use keyset cursors, structured errors, health probes and feature flags.
- Never open generated directories, lockfiles, builds, large fixtures or snapshots.
- Do not call chat encrypted without a precise qualifier.
- Read the closest nested `AGENTS.md` for local conventions.

## Pointers
- Current status: `docs/CONTEXT/STATE.md`
- Work order: `docs/ROADMAP.md`
- Architecture digest: `docs/SPEC_DIGEST.md`
- Skills: `.agents/skills/`
- Per-phase checklists: `docs/PHASES/`
