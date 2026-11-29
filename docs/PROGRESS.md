# GenX Rebuild Progress

- **Current Phase:** Phase 3.3 — Profile & Settings (**Completed & Verified**) -> Starting **Phase 3.4 (Explore & Search)**
- **Active Branch:** `feat/ig-parity-rebuild` (branched from `refactor/slim-codebase`)
- **Last Updated:** 2026-11-29

## Completed
- **Phase 0 / Cleanup (`refactor/slim-codebase`):** Removed build leftovers, binary bloat, 4 dead workspace packages, 7 orphaned web files, phantom IaC, and deduplicated backend rate limiters into `@genx/resilience`.
- **Phase 1 — Research & Parity Audit:**
  - Created [docs/IG_PARITY.md](./IG_PARITY.md) covering all 7 sections with P0/P1/P2 tags, verified statuses, and dependency-ordered build plan.
  - Created architecture decision records: [ADR 0002](./ADR/0002-design-system-and-ui-architecture.md), [ADR 0003](./ADR/0003-client-data-layer-and-virtualization.md), [ADR 0004](./ADR/0004-scale-to-100k-backend-architecture.md).
- **Phase 2 — Design System & Visual Preview (Approved):**
  - Upgraded `@genx/ui-kit` tokens, themes (`Obsidian` dark default, `Alabaster` light, `neon`, `cyberpunk`, `system`), typography, and components (`Avatar` rings, `Sheet`, `ActionMenu`, `Skeleton`, `EmptyState`, `IconButton`, `Switch`, `MediaViewer`).
  - Built `/design-system` living component gallery + interactive Sample Home Screen preview (`tests/e2e/design-system.spec.ts` passing).
- **Phase 3.1 — Upload Studio & Shared Post Viewer:**
  - Installed `@tanstack/react-query` & `@tanstack/react-virtual` and wired `QueryClientProvider` in `apps/web/components/app-providers.tsx`.
  - Extended `@genx/shared-types` & `@genx/i18n` (`en`/`hi`); added additive Prisma migration `20261129230000_post_settings_and_upload_meta` (documented apply + rollback in [docs/MIGRATION_NOTES.md](./MIGRATION_NOTES.md)).
  - Eliminated N+1 reply queries in `services/content-service/src/comment-queries.ts`, enforced `COMMENTS_DISABLED` (403), and added `PATCH /v1/posts/:postId` across `content-service` & `api-gateway`.
  - Built modular **Upload Studio** (`apps/web/components/upload/*`, `apps/web/components/upload-modal.tsx`): unified Post/Reel/Story switcher, Text Story cards, drag-drop, carousel reorder, crop/aspect/zoom, filters/adjustments + canvas export, video trim & cover-frame scrubber, click-to-tag people, `@mention`/`#hashtag` autocomplete, `hideLikeCount` & `commentsDisabled` switches, draft persistence, discard confirm, and per-item progress/retry.
  - Upgraded `PostMenuModal` (`Sheet` + `ActionMenu` with full Owner & Viewer parity) and `PostModalView` (`Edit`, `Report`, `About this account` dialogs, keyboard `ArrowLeft`/`ArrowRight` navigation, hidden like counts, and disabled-comment lock).
  - Verified with `corepack pnpm guards` (5/5), `@genx/shared-types` (9/9), `@genx/i18n` (4/4), `@genx/content-service` (47/47 unit+boundary, 9 env-gated skipped), `@genx/api-gateway` (37/37), `@genx/web` (27/27 + `tsc` + `next build`), and Playwright `upload-and-viewer.spec.ts` + `design-system.spec.ts` across `1440x900`, `900x1024`, `390x844` (0 console/page errors, 0 overflow, all 5 screenshots reviewed).
- **Phase 3.2 — Home (Stories, Feed, Right Rail, AppShell & PostCard):**
  - Enriched `content-service` `listHomeFeed` & `listPublicFeed` with engagement counts, `hideLikeCount`/`commentsDisabled`, batched `isLikedByMe`/`isSavedByMe`, and `PostMedia` metadata; updated `feed-hydration.ts` to skip redundant `getPost`/profile waterfall fetches.
  - Upgraded `AppShell` (`AppShellMoreMenu`, removed `Live`/`Market` sidebar clutter), `PostHeader` (clickable location link), `PostMedia` (touch swipe, persisted/synced mute state, tagged-people pins), and `PostCard` (all `PostMenuModal` + `PostViewerDialogs` actions wired).
  - Upgraded `StoryTray` (`ringCloseFriends`, `StoryTraySkeleton`, `+` opens unified Upload Studio in `STORY` mode) and `/stories/[id]` (`StoryViewerStage` with 5s auto-advance, hold-to-pause, keyboard `ArrowLeft`/`ArrowRight`/`Space`/`Escape`/`M`, horizontal swipe, `Mute`/`Report`/`Viewers`/`Highlight` sheet).
  - Rebuilt Home layout (`LiveFeed`, `HomeRightRail`, `InlineSuggestionsCard`) with `For you` / `Following` switcher, `"New posts"` pill, `PostCardSkeleton`, `EmptyState`, and `"You're all caught up"` marker.
  - Verified with `corepack pnpm guards` (5/5), `@genx/i18n` (4/4), `@genx/content-service` (47/47 unit+boundary), `@genx/web` (27/27 + `tsc` + `next build`), and Playwright (`home.spec.ts`, `upload-and-viewer.spec.ts`, `design-system.spec.ts` — 3/3 suites passing across desktop/tablet/mobile with all 4 screenshots reviewed).
- **Phase 3.3 — Profile & Settings:**
  - Added `profileV2.*` i18n keys (`en.ts`/`hi.ts`, `@genx/i18n` 4/4 PASS).
  - Built modular Profile components (`apps/web/components/profile/*`): `ProfileHighlightsRow` (list, `+ New` modal, reorder, `/stories/[id]` link), `ProfileMutualsLine` (`Followed by`), and `ProfileSavedCollections` (`All posts`, collection filter pills, `+ New collection`).
  - Added `apps/web/app/u/[username]/tagged/page.tsx`, upgraded `ProfileGridSection` with Lucide icons (`Pin`, `Clapperboard`, `Layers`, hover stats), and wired `ProfileView` to open `<PostModalView />` with prev/next keyboard/arrow cycling and `post-sync-bus` updates.
  - Added `SettingsInteractionsCard` (`comments`, `tags`, `mentions`, `hide story from`) on `/settings` and `Stories` tab on `/archive`.
  - Verified with `corepack pnpm guards` (5/5), `@genx/web` (27/27 + `tsc` + `next build`), and Playwright (`profile.spec.ts`, `home.spec.ts`, `upload-and-viewer.spec.ts`, `design-system.spec.ts` — 4/4 passing with all 4 screenshots reviewed).

## Next Step
- **Phase 3.4 — Explore & Search:** Plan and implement 5-tile asymmetric mosaic, hover stats, next/prev shared Post Viewer, "Not interested", debounced recent searches + clear/remove, places/locations, dedicated Hashtag/Location Top+Recent views, Suggested Accounts page, and Redis TLS readiness fix if applicable.

## Known Blockers / Environment Constraints
- `.env` points at production cloud services (Neon, Upstash, Supabase, LiveKit) — never run migrations, seeds, or destructive scripts against `.env` (apply `20261129230000_post_settings_and_upload_meta` manually per [docs/MIGRATION_NOTES.md](./MIGRATION_NOTES.md)).
- Local Docker Desktop daemon is stopped (`DOCKER_DAEMON=OFFLINE`).
- Browser E2E uses Playwright Chromium binary (`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`) because Chrome DevTools MCP could not attach (`DevToolsActivePort` missing).
