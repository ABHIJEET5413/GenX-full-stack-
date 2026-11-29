# GenX Rebuild Progress

- **Current Phase:** Phase 2 — Design System, Living Gallery & Sample Home Preview (**Awaiting User Approval**)
- **Active Branch:** `feat/ig-parity-rebuild` (branched from `refactor/slim-codebase`)
- **Last Updated:** 2026-11-29

## Completed
- **Phase 0 / Cleanup (`refactor/slim-codebase`):** Removed build leftovers, binary bloat, 4 dead workspace packages, 7 orphaned web files, phantom IaC, and deduplicated backend rate limiters into `@genx/resilience`.
- **Phase 1 — Research & Parity Audit:**
  - Created [docs/IG_PARITY.md](./IG_PARITY.md) covering all 7 sections (Home, Explore, Reels, Messages, Notifications, Profile, Upload) with P0/P1/P2 tags, verified code statuses, and dependency-ordered build plan.
  - Created architecture decision records: [ADR 0002](./ADR/0002-design-system-and-ui-architecture.md), [ADR 0003](./ADR/0003-client-data-layer-and-virtualization.md), [ADR 0004](./ADR/0004-scale-to-100k-backend-architecture.md).
- **Phase 2 — Design System & Visual Preview:**
  - Upgraded `@genx/ui-kit` tokens (`Obsidian` dark default, `Alabaster` light, plus `neon`, `cyberpunk`, `system`), motion curves, elevation, and typography (`Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono` via `next/font/google`).
  - Elevated `Avatar` (unseen, seen, close-friends rings, online dot, `+` badge), `Button`, `Input`, `Card`, `Badge`, `Modal`, `Tabs`, `Toast`, and added 7 new primitives (`Sheet`, `ActionMenu`, `Skeleton`/`StoryTraySkeleton`/`PostCardSkeleton`, `EmptyState`, `IconButton`, `Switch`, `MediaViewer`).
  - Built `/design-system` living component gallery + interactive Sample Home Screen preview (`apps/web/app/design-system/page.tsx`, `apps/web/components/design-system/*`) and `apps/web/app/icon.svg`.
  - Verified with `pnpm guards` (5/5), `@genx/ui-kit` typecheck + tests (3/3), `@genx/web` typecheck + tests (23/23) + `next build` (31/31 routes), and Playwright E2E + multi-viewport screenshot review (`1440x900`, `900x1024`, `390x844` in Obsidian & Alabaster; 0 console/page errors, 0 horizontal overflow).

## Next Step
- **STOPPED AT PHASE 2 REVIEW GATE:** Waiting for user approval of the visual direction (`/design-system` gallery & Sample Home preview) before beginning **Phase 3.1 (Upload & Shared Post Viewer)**.

## Known Blockers / Environment Constraints
- `.env` points at production cloud services (Neon, Upstash, Supabase, LiveKit) — never run migrations, seeds, or destructive scripts against `.env`.
- Local Docker Desktop daemon is currently stopped (`DOCKER_DAEMON=OFFLINE`).
- Chrome DevTools MCP could not attach (`DevToolsActivePort` missing), so browser verification ran via Playwright against the local Chromium binary and `next start -p 3000`.
