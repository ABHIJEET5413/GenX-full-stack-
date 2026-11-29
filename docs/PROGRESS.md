# GenX Rebuild Progress

- **Current Phase:** Phase 4 — Cross-Cutting Polish & Final Verification (**Completed & Verified**)
- **Active Branch:** `feat/ig-parity-rebuild` (branched from `refactor/slim-codebase`)
- **Last Updated:** 2026-11-30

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
- **Phase 3.4 — Explore & Search:**
  - Created `apps/web/lib/recent-searches.ts` (+ `recent-searches.test.ts`) persisting recent searches (accounts, hashtags, places, queries up to 15 items) and dismissed Explore IDs in `localStorage`.
  - Added EN/HI Explore & Search i18n keys (`@genx/i18n` 4/4 PASS).
  - Upgraded `SidebarSearch` (`sidebar-search.tsx` + `sidebar-search-dropdown.tsx`) and `/search` (`app/search/page.tsx` + `search-recents-card.tsx`) with empty-focus Recent Searches (individual remove & Clear all), Place autocomplete suggestions, and direct hashtag/location routing (`feed-format.ts`, `post-header.tsx`, `home-right-rail.tsx`).
  - Rebuilt `/explore` (`app/explore/page.tsx`, `explore-mosaic-grid.tsx`, `explore.module.css`) with Instagram's 5-tile asymmetric mosaic (tall alternating 1x2 tiles + square tiles), `Clapperboard`/`Layers` type badges, hover stats, smart image-poster rendering, `"Not interested"` dismissal with Undo, trending hashtag pills, matching mosaic skeletons, and shared `<PostModalView />` with prev/next cycling.
  - Added `/explore/tags/[tag]`, `/explore/locations/[slug]` (`ExploreCollectionView` with `Top`/`Recent` tabs + modal cycling), and `/explore/people` (Suggested Accounts directory with filter + `<FollowButton />`).
  - Verified with `corepack pnpm guards` (5/5), `@genx/i18n` (4/4), `@genx/web` (9 files / 30 tests + `tsc` + `next build` across 32 routes), Playwright multi-viewport QA (`12/12` across `explore.spec.ts`, `profile.spec.ts`, `home.spec.ts`, `upload-and-viewer.spec.ts`, `design-system.spec.ts`, followed by `4/4` on `explore.spec.ts` after image-poster refinement and visual screenshot review).
- **Phase 3.5 — Reels:**
  - Enriched `services/content-service/src/discovery.ts` (`listReels`) with batched `likeCount`, `commentCount`, `hideLikeCount`, `commentsDisabled`, `isLikedByMe`, and `isSavedByMe`.
  - Added EN/HI `reels.*` i18n keys (`packages/i18n/src/locales/{en,hi}.ts`, `@genx/i18n` 4/4 PASS).
  - Built modular Reels vertical snap player (`apps/web/components/reels/{reel-window.ts,reel-window.test.ts,reel-comments-sheet.tsx,reel-comments-sheet.module.css,reel-stage-card.tsx}`, `apps/web/app/reels/{page.tsx,reels.module.css}`): full-height snap stage, `IntersectionObserver` autoplay-in-view, muted default with persistent global sync, tap-to-pause + scrubber, keyboard shortcuts (`ArrowUp`/`ArrowDown`/`Space`/`M`), next-reel preload + 3-slot windowed `<video>` virtualization, double-tap heart burst, right action rail + `<FollowButton />`, expandable `@mention`/`#hashtag` caption + audio pill, in-place `<ReelCommentsSheet />` drawer, `viewReel` tracking, and unified Upload Studio `REEL` launcher.
  - Verified with `corepack pnpm guards` (5/5), `@genx/content-service` (47/47 unit+boundary, 9 skipped + `tsc`), `@genx/web` (10 files / 32 tests + `tsc` + `next build` across 32 routes), and Playwright (`reels.spec.ts` 4/4 across desktop & mobile after prior 12/12 regression run across Phases 2–3.4 + visual review of all 4 `p35-*.png` screenshots).
- **Phase 3.6 — Messages (Direct):**
  - Created `apps/web/lib/dm-offline-queue.ts` (+ `dm-offline-queue.test.ts`): message de-duplication (`dedupeMessages`), 15-minute edit window check (`canEditMessage`), pinned conversation persistence & sorting, and group name storage.
  - Added 25 EN/HI `messages.*` i18n keys (`@genx/i18n` 4/4 PASS).
  - Built modular DM subcomponents (`apps/web/components/dm/{dm-thread-search.tsx,dm-forward-modal.tsx,dm-edit-modal.tsx,dm-sub.module.css}`).
  - Upgraded `dm-message-bubble.tsx`, `dm-composer.tsx`, `dm-info-drawer.tsx`, `dm-inbox.tsx`, `dm-new-message-modal.tsx`, `dm-thread.tsx`, and `dm-shell.tsx` (all strictly `< 400` lines, crisp Lucide icons): reply-to preview & quote, story-reply context badge, link preview card, 15m Edit + `Edited` badge, Forward modal, Copy toast, Vanish mode banner & switch, In-chat Search with jump-to-message, Pin/Unpin chats, Restrict & Activity Status toggle, multi-select Group creation modal, and automatic online reconnect retry queue + offline banner while keeping calls intact.
  - Verified with `corepack pnpm guards` (5/5, 343 TS files), `@genx/i18n` (4/4), `@genx/web` (11 files / 36 tests + `tsc` + `next build`), and Playwright `messages.spec.ts` (4/4 passing across desktop, tablet & mobile + visual review of refreshed `p36-*.png` screenshots).

- **Phase 3.7 — Notifications:**
  - Extended `packages/i18n/src/locales/{en,hi}.ts` with 19 EN/HI notification keys (`new`, `storyMentioned`, `storyReplied`, `storyReacted`, `taggedYou`, `pauseAll`, `pauseAllDesc`, `pausedBanner`, `resumeAll`, `prefsStories`, `webPush*`, `filter*`, `settingsTitle`, `@genx/i18n` 4/4 PASS).
  - Upgraded `apps/web/lib/notif-format.ts` (+ `notif-format.test.ts`): `New` unread section, `filterNotificationsByTab` (`All`/`Likes`/`Comments`/`Follows`/`Mentions`), and story mention/reply/reaction action copy + `/stories/:id` deep links.
  - Upgraded `packages/ui-kit/src/components/switch.tsx` to forward `aria-label` cleanly (`@genx/ui-kit` 3/3 PASS) and upgraded `apps/web/components/privacy-notif-card.tsx` with `Pause all` master toggle, per-type switches, Story alerts toggle, Browser Web Push opt-in/status, and `embedded` prop.
  - Rebuilt `apps/web/app/notifications/page.tsx` (`399` lines), `apps/web/app/notifications/requests/page.tsx`, and `apps/web/components/notification-row.tsx` with category filter pills, Settings `Sheet`, crisp Lucide icons, unified `<EmptyState />` & `<Skeleton />`, and explicit click / Mark-all-read state without jarring auto-jump.
  - Verified with `corepack pnpm guards` (5/5), `@genx/i18n` (4/4), `@genx/ui-kit` (3/3), `@genx/web` (12 files / 38 tests + `tsc` + `next build`), and Playwright `notifications.spec.ts` (3/3 passing across desktop, tablet & mobile with 0 console errors, 0 overflow, and all 4 `p37-*.png` screenshots visually reviewed).

- **Phase 4 — Cross-Cutting Polish & Final Verification:**
  - Verified zero out-of-scope Repost entry points across tracked `apps/web` and `services/` source files.
  - Ran full workspace verification sequentially: `corepack pnpm guards` (`5/5` across 343 TS files), `@genx/shared-types` (`9/9`), `@genx/i18n` (`4/4` EN/HI parity), `@genx/ui-kit` (`3/3`), `@genx/content-service` (`47/47` unit+boundary, 9 env-gated skipped + `tsc --noEmit`), `@genx/api-gateway` (`37/37`), `@genx/web` (`12 files / 38 tests` + `tsc --noEmit` + `next build` across 32 routes).
  - Ran all 8 Playwright E2E suites sequentially (`--workers=1`) against the built Next.js production server (`design-system`, `upload-and-viewer`, `home`, `profile`, `explore`, `reels`, `messages`, `notifications`): **23 passed, 0 failed** (3 project-filtered skips across desktop/mobile) with zero console errors, zero horizontal overflow, and full visual screenshot QA across `1440x900`, `900x1024`, and `390x844`.

## Next Step
- Operator review & merge of `feat/ig-parity-rebuild`, followed by manual production Prisma migration (`20261129230000_post_settings_and_upload_meta` per [docs/MIGRATION_NOTES.md](./MIGRATION_NOTES.md)) and redeploy.

## Known Blockers / Environment Constraints
- `.env` points at production cloud services (Neon, Upstash, Supabase, LiveKit) — never run migrations, seeds, or destructive scripts against `.env` (apply `20261129230000_post_settings_and_upload_meta` manually per [docs/MIGRATION_NOTES.md](./MIGRATION_NOTES.md)).
- Local Docker Desktop daemon is stopped (`DOCKER_DAEMON=OFFLINE`).
- Browser E2E uses Playwright Chromium binary (`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`) because Chrome DevTools MCP could not attach (`DevToolsActivePort` missing).
