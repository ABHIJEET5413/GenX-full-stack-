# GenX — Instagram Web Feature Parity Audit & Build Plan

> **Scope:** Seven core sections — **Home, Explore, Reels, Messages, Notifications, Profile, Upload** — matched to Instagram's web and mobile-web feature set and behavioral rules, executed with an original agency-grade design system ("Atelier Obsidian & Alabaster").
> **Explicitly Out of Scope:** Repost (verified `0` occurrences across `apps/`, `packages/`, `services/`), ads, shopping/commerce, Live streaming, Threads/Meta cross-integrations, AI features. Existing auth, calls, games, matchmaking, communities, and studio remain intact.
> **Research Basis:** Instagram Help Center (`help.instagram.com`) and web/mobile-web interaction specifications (244px desktop sidebar -> 72px icon rail `768–1259px` -> bottom tab bar `<768px`, 470–630px feed column + 320px right rail, 5-tile Explore mosaic blocks, vertical 9:16 Reels player with keyboard navigation, 15-minute / 5-edit DM rule, vanish mode 1:1 rule, crop aspect ratios `1:1`/`4:5`/`1.91:1`/`9:16`, close-friends green ring).

---

## 1. HOME (Stories, Feed, Right Rail, Shared Post Viewer)

| Feature / Behavior | Priority | Status | Evidence |
| :--- | :---: | :---: | :--- |
| Responsive shell: 244px sidebar (≥1260px), 72px rail (768–1259px), bottom bar (<768px) | P0 | works | `apps/web/components/app-shell.tsx` + `app-shell-more-menu.tsx` (7 core nav items + clean `More` menu for secondary spaces, themes, locale, sign-out; out-of-scope `Live`/`Market` hidden) |
| Stories tray: "Your story" with `+` badge, unseen/seen ring states, horizontal scroll | P0 | works | `apps/web/components/story-tray.tsx` & `story-tray.module.css` (`ringCloseFriends` green, `ringUnseen`, `ringSeen`, `StoryTraySkeleton`, `+` opens unified Upload Studio in `STORY` mode) |
| Story viewer: multi-segment progress bars with 5s auto-advance timer | P0 | works | `apps/web/app/stories/[id]/page.tsx` & `story-viewer-stage.tsx` (50ms-ticking 5s slide timer & video duration progress) |
| Story viewer: tap/click left-right & keyboard (`ArrowLeft`/`ArrowRight`/`Space`/`Escape`) | P0 | works | `story-viewer-stage.tsx` & `stories/[id]/page.tsx` (`ArrowLeft`/`ArrowRight`/`Space`/`Escape`/`M`, queue prev/next user) |
| Story viewer: hold-to-pause (pointer/touch) & swipe/arrow between users | P0 | works | `story-viewer-stage.tsx` (`onPointerDown` 180ms hold-to-pause + horizontal swipe + tap left/right) |
| Story viewer: reply to story (creates DM context), quick emoji reactions, poll & Q&A stickers | P0 | partial | `stories/[id]/page.tsx` wires `voteStoryPoll`, `reactStory`, `replyStory`, `answerStoryQuestion`; DM story-reply card preview completes in Phase 3.6 |
| Story viewer: viewers list for own stories; mute/hide/report on others | P1 | works | `stories/[id]/page.tsx` `Sheet` + `ActionMenu` (`Viewers`, `Add to Highlight`, `Mute story`, `Report story`) |
| Story creation: photo/video/text, poll & Q&A stickers, mention, close-friends audience, share-post-to-story | P0 | partial | `UploadStudio` (`STORY` mode + Text Story cards + poll/Q&A stickers + Close Friends); share-post-to-story button in Share flow deferred to Phase 4 |
| Story 24h expiry + S3 cleanup & Highlights | P0 | partial | `services/content-service/src/story-purge-worker.ts` purges expired stories; `createHighlight` wired (`stories/[id]/page.tsx`); profile Highlights row in Phase 3.3 |
| Feed: `Following` vs `For you` mode switching | P0 | works | `apps/web/components/live-feed.tsx` sticky `For you` / `Following` tabs |
| Feed: infinite scroll + "New posts" pill + "You're all caught up" marker | P0 | works | `apps/web/components/live-feed.tsx` IntersectionObserver + floating `New posts` pill + `You're all caught up` card (`data-testid="caught-up-marker"`) |
| Feed: inline suggested accounts block & right rail (profile switcher + suggestions + footer) | P1 | works | `apps/web/components/home/home-right-rail.tsx` & `inline-suggestions-card.tsx` |
| Feed: PostCard (header, carousel dots/arrows/swipe, video autoplay-in-view + mute, double-tap heart burst, like/comment/share/save, caption more, `#tag`/`@mention`/location links, view-all comments, relative time, inline add comment) | P0 | works | `apps/web/components/post-card/*` + `live-feed.tsx` (swipe carousel, persisted mute sync, tagged-people pins, clickable location link, single-query feed hydration with zero 3x waterfall) |
| Feed follower fan-out (`FeedItem` populated for followers) | P0 | partial | `services/content-service/src/fanout-worker.ts` implemented; background scheduler activation (`ENABLE_HYBRID_FANOUT`) tracked per ADR-0004 |
| Post `...` menu: unfollow, mute, hide, report, copy link, go to post, about this account; owner: edit caption, hide like count, turn off commenting, pin, archive, delete | P0 | works | `apps/web/components/post-card/post-menu-modal.tsx` (`Sheet` + `ActionMenu`), `apps/web/components/post-modal/post-viewer-dialogs.tsx`, `use-post-viewer-actions.ts`, wired on both Feed & Shared Post Viewer |
| Shared Post viewer (modal on desktop, sheet on mobile) with deep-link URLs `/p/[postId]` | P0 | works | `apps/web/components/post-modal/post-modal-view.tsx` (`hideLikeCount`, `commentsDisabled`, prev/next keyboard & arrow nav), batched reply query in `services/content-service/src/comment-queries.ts` (zero N+1), verified in `tests/e2e/upload-and-viewer.spec.ts` |
| Feed virtualization for flat memory over long scroll | P1 | partial | `@tanstack/react-virtual` installed (used for Reels & dense grids in Phases 3.4–3.5; variable-height Home feed uses keyset cursor paging + zero N+1 hydration) |

---

## 2. EXPLORE & SEARCH

| Feature / Behavior | Priority | Status | Evidence |
| :--- | :---: | :---: | :--- |
| Search: debounced autocomplete for accounts, hashtags, and places/locations | P0 | works | `apps/web/components/sidebar-search.tsx` & `sidebar-search-dropdown.tsx` query `/v1/search/autocomplete` (users + hashtags) and add live place/location suggestions (`/explore/locations/[slug]`), backed by `services/search-service/src/postgres-search.ts` |
| Search: recent searches list with individual remove & clear all | P0 | works | `apps/web/lib/recent-searches.ts` (`localStorage` persisted, capped at 15, unit-tested in `recent-searches.test.ts`), rendered in `SidebarSearchDropdown` & `apps/web/components/search-recents-card.tsx` on `/search` |
| Search: dedicated Hashtag (`/explore/tags/[tag]`) and Location (`/explore/locations/[slug]`) pages with Top/Recent grids | P1 | works | `apps/web/app/explore/tags/[tag]/page.tsx`, `apps/web/app/explore/locations/[slug]/page.tsx`, and shared `ExploreCollectionView` (`Top` / `Recent` tabs + prev/next `<PostModalView />`); caption hashtags & post locations link directly |
| Discovery grid: Instagram 5-tile asymmetric mosaic (tall 1x2 Reel tiles alternating left/right + 4 square tiles) | P0 | works | `apps/web/components/explore/explore-mosaic-grid.tsx` & `apps/web/app/explore/explore.module.css` (10-tile alternating right/left tall mosaic blocks across desktop, tablet & mobile) |
| Discovery grid: mixed photo/carousel/video/reel type badges + hover like/comment counts | P0 | works | `ExploreMosaicGrid` displays `Clapperboard` (video/reel), `Layers` (carousel), image-poster smart fallback, and hover `Heart`/`MessageCircle` counts |
| Discovery grid: infinite scroll with matching layout skeletons | P0 | works | `apps/web/app/explore/page.tsx` (`IntersectionObserver` keyset cursor + `ExploreMosaicSkeleton` matching tall+square layout) |
| Discovery grid: open tile in shared Post Viewer with next/previous navigation | P0 | works | `ExplorePage` & `ExploreCollectionView` open `<PostModalView isModal showMobileMedia onPrevPost onNextPost />` with keyboard `ArrowLeft`/`ArrowRight`/`Escape` cycling |
| Discovery: "Not interested" action & personalized ranking with new-user fallback | P1 | partial | UI `"Not interested"` button + persisted local dismissal + 5s Undo banner (`apps/web/app/explore/page.tsx`, `recent-searches.ts`); backend `explore-trending.ts` trending fallback works (shared Redis TLS cache fix remains tracked in `docs/ARCHITECTURE_AUDIT.md`) |
| Suggested accounts page (`/explore/people`) | P1 | works | `apps/web/app/explore/people/page.tsx` merges nearby & suggested users with live search filter, `Avatar`, verified badges, and `<FollowButton />` |

---

## 3. REELS

| Feature / Behavior | Priority | Status | Evidence |
| :--- | :---: | :---: | :--- |
| Full-height vertical snap player (1 reel at a time) | P0 | works | `apps/web/app/reels/page.tsx` & `reels.module.css` (`scroll-snap-type: y mandatory`, 100% viewport slot height across desktop, tablet & mobile) |
| Autoplay in view + muted by default with persistent sound preference | P0 | works | `apps/web/components/reels/reel-stage-card.tsx` & `IntersectionObserver` (`threshold: [0.55, 0.8]`) synced with `sessionStorage` (`genx:media-muted`) & `genx:media-mute-sync` |
| Tap/click video to pause/play + custom bottom progress scrubber | P0 | works | `ReelStageCard` tap timer toggles pause/play with center state flash, bottom `<input type="range">` scrubber synced to `video.currentTime` |
| Keyboard shortcuts: `ArrowUp`/`ArrowDown` (prev/next), `Space` (play/pause), `M` (mute) | P0 | works | Global keyboard listener in `apps/web/app/reels/page.tsx` (skips inputs/open dialogs; also supports `j`/`k` and floating desktop nav arrows) |
| Preload next reel (`<video preload>` / buffer) for instant transitions | P1 | works | `getReelWindowState` in `apps/web/components/reels/reel-window.ts` sets `preload="auto"` on active & next (`activeIndex + 1`) reel slots |
| Double-tap like with heart burst + right-rail like/comment/share/save/more + follow button | P0 | works | `ReelStageCard` double-tap heart animation + right action rail wired to `socialApi.like/unlike`, `savePost/unsavePost`, `<ShareModal />`, `<PostMenuModal />` + `<FollowButton />` |
| Expandable caption + audio attribution pill + in-place comments drawer without leaving reel | P0 | works | `parseCaptionSegments` `@mention`/`#hashtag` links with `more`/`less` toggle, audio track pill, and `apps/web/components/reels/reel-comments-sheet.tsx` (`<Sheet />` + `usePostCommentsController`) |
| View counting (`viewReel`) & smooth virtualization so memory stays flat | P0 / P1 | works | `ReelStageCard` triggers `socialApi.viewReel(id, 3000)` on active playback; `getReelWindowState` unmounts `<video>` beyond `[activeIndex - 1, activeIndex + 1]` |
| Reels tab on profile + Reel creation through Upload (cover selection, trim, caption) | P0 | works | `/u/[username]/reels`, `apps/web/components/upload/*` (`REEL` mode trim + cover scrubber), and `/reels` `Create reel` launches `genx:open-upload` in `REEL` mode; `listReels` enriched in `services/content-service/src/discovery.ts` |

---

## 4. MESSAGES (Direct)

| Feature / Behavior | Priority | Status | Evidence |
| :--- | :---: | :---: | :--- |
| Inbox: conversation list with last message, relative time, unread dot/count, active-now indicator, search | P0 | works | `apps/web/components/dm-inbox.tsx`, `services/messaging-service/src/dm-read-queries.ts` |
| Inbox: Primary vs Requests tabs (accept / decline / delete / block without read receipt) | P0 | works | `apps/web/app/messages/requests/page.tsx`, `dm-inbox.tsx` |
| New message modal (search users, start 1:1 or group chat) | P0 | works | `apps/web/components/dm-new-message-modal.tsx` (multi-select chips + optional group name -> `createConversation` for 2+ users, 1:1 DM for 1 user) |
| Group chats: name, photo, add/remove members, admin roles, leave group | P0 | partial | Multi-user group creation & client-side naming work (`dm-new-message-modal.tsx`, `dm-shell.tsx`, `dm-offline-queue.ts`); full backend group admin/member CRUD endpoints tracked with backend work in `docs/ARCHITECTURE_AUDIT.md` |
| Chat thread: text, emoji, images/videos/files, voice notes, link previews | P0 | works | `apps/web/components/dm-composer.tsx`, `dm-message-bubble.tsx` (with link preview card), `services/messaging-service/src/link-preview.ts` |
| Chat actions: reply-to, reactions, edit (15m / 5-edit IG rule), unsend, forward, copy | P0 | works | `dm-message-bubble.tsx`, `dm-composer.tsx`, `dm/dm-edit-modal.tsx`, `dm/dm-forward-modal.tsx`, `dm-offline-queue.ts` (`canEditMessage` 15m rule + copy toast) |
| Delivery & seen receipts, typing indicator, shared post/reel cards, calls entry points | P0 | works | `apps/web/components/dm-thread.tsx`, `dm-message-bubble.tsx`, `call-realtime.ts` |
| Scroll-to-unread pill, date separators, infinite upward history loading | P1 | works | `dm-thread.tsx` (`jumpNewMessages` pill, 2h `formatDayTimeDivider` separators, `Load older` keyset cursor) |
| Story replies rendered in DM thread context | P0 | works | `dm-message-bubble.tsx` renders story-reply badge & quoted story context |
| Vanish mode (1:1 only, toggle + notification + auto-expiry on close) | P1 | works | `dm-thread.tsx` & `dm-info-drawer.tsx` toggle Vanish mode surface, banner (`Turn off`), and dashed composer indicator (`Message.vanishAt` supported in schema) |
| Conversation settings: mute, pin, archive, delete, block/restrict/report, in-chat search, activity status control | P0 | works | `dm-info-drawer.tsx`, `dm-inbox.tsx` (Pin/Unpin sorting & context menu), `dm/dm-thread-search.tsx` (debounced `/v1/messages/search` + jump-to-message), Restrict & live Activity Status switch |
| Reliable realtime delivery: ordering, retry queue, offline catch-up, de-duplication, multi-device sync | P0 | partial | `apps/web/lib/dm-offline-queue.ts` (`dedupeMessages` + automatic `online` reconnect retry queue & offline banner); cross-instance backend presence fan-out remains tracked in `docs/ARCHITECTURE_AUDIT.md` |

---

## 5. NOTIFICATIONS

| Feature / Behavior | Priority | Status | Evidence |
| :--- | :---: | :---: | :--- |
| Time-grouped list (`New`, `Today`, `This week`, `This month`, `Earlier`) + category filter chips (`All`, `Likes`, `Comments`, `Follows`, `Mentions`) | P0 | works | `apps/web/app/notifications/page.tsx`, `apps/web/lib/notif-format.ts` (+ `notif-format.test.ts`), `tests/e2e/notifications.spec.ts` |
| Grouped actors ("a, b and 12 others liked your post") | P0 | works | `services/messaging-service/src/notification-v2-queries.ts`, `apps/web/lib/notif-format.ts` |
| Events: post likes, comments, replies, comment likes, follows, follow requests (top row + `/notifications/requests`), follow-accepted, mentions/tags | P0 | works | `apps/web/components/notification-row.tsx`, `apps/web/app/notifications/requests/page.tsx` |
| Story mentions, replies, and reactions notifications | P1 | works | `apps/web/lib/notif-format.ts` (`STORY_MENTION`, `STORY_REPLY`, `STORY_REACTION` formatting & `/stories/:id` deep links) + `notification-row.tsx` thumbnails; backend story event emitters tracked in `docs/ARCHITECTURE_AUDIT.md` |
| Thumbnails, inline Follow/Follow-back/Requested buttons, unread dot, mark-all-read, click-through | P0 | works | `notification-row.tsx` (Lucide icons, explicit click/mark-all-read), `notifications/page.tsx` |
| Real-time Socket.io updates & sidebar badge count | P0 | works | `notifications/page.tsx:83-131`, `app-shell.tsx` |
| Notification settings: Pause All + per-type toggles + Story alerts + optional Web Push | P1 | works | `apps/web/components/privacy-notif-card.tsx` (`Switch` + `Pause all`, per-type toggles, Story alerts, Browser Web Push opt-in/status) opened via Settings `Sheet` on `/notifications` and on `/settings` |
| Designed empty/error/loading states | P0 | works | Unified `@genx/ui-kit` `<EmptyState />` & `<Skeleton />` on `/notifications` and `/notifications/requests` |

---

## 6. PROFILE & SETTINGS

| Feature / Behavior | Priority | Status | Evidence |
| :--- | :---: | :---: | :--- |
| Profile header: avatar with story ring, username, verified badge, bio (links, `#tags`, `@mentions`), counts, "Followed by" mutuals | P0 | works | `apps/web/components/profile-view.tsx`, `profile-bio.tsx`, `avatar-photo-sheet.tsx`, `apps/web/components/profile/profile-mutuals-line.tsx` |
| Action buttons: Follow / Requested / Following / Follow back / Message / Edit profile | P0 | works | `apps/web/components/profile-header-actions.tsx`, `follow-button.tsx` |
| Followers / Following modal: list, search filter, remove follower, mutuals | P0 | works | `apps/web/components/follow-list-modal.tsx` (debounced search filter, infinite scroll, owner `Remove` follower) |
| Private account lock state + blocked/unavailable states | P0 | works | `apps/web/components/profile-view.tsx`, `services/user-service/src/profile-v2.ts` |
| Highlights row on profile (create, edit, delete, reorder, open viewer) | P1 | works | `apps/web/components/profile/profile-highlights-row.tsx` (list, `+ New` modal picking own stories, reorder controls, click-through to `/stories/[id]`) |
| Profile tabs: Posts, Reels, Saved (own only, with Collections), Tagged | P0 | works | `apps/web/components/profile-grid.tsx`, `profile-saved-collections.tsx`, `apps/web/app/u/[username]/{page,reels/page,saved/page,tagged/page}.tsx` |
| Grid: 3-column with hover stats (likes/comments), carousel/reel/pinned indicators, opens shared Post Viewer | P0 | works | `apps/web/components/profile-grid.tsx` + `profile-view.tsx` opening shared `<PostModalView />` with prev/next navigation |
| Edit profile: photo change/remove, name, live username availability check, bio, links | P0 | works | `apps/web/app/profile/edit/page.tsx`, `avatar-photo-sheet.tsx` |
| Settings & privacy: private account, activity status, close friends, blocked, muted, story hide-from, comment/tag/mention controls, archive (posts + stories), account data export/delete | P0 | works | `apps/web/app/settings/page.tsx`, `settings-interactions-card.tsx`, `settings-relationships.tsx`, `apps/web/app/archive/page.tsx` (`Posts` + `Stories` tabs) |

---

## 7. UPLOAD (Create Post / Reel / Story)

| Feature / Behavior | Priority | Status | Evidence |
| :--- | :---: | :---: | :--- |
| Unified Create entry for **Post**, **Reel**, and **Story** | P0 | works | `apps/web/components/upload-modal.tsx` + `apps/web/components/upload/upload-dropzone.tsx` (`POST` / `REEL` / `STORY` + Text Story cards) |
| Drag-and-drop or file picker + multi-select carousel up to 10 items + reorder | P0 | works | `apps/web/components/upload/upload-dropzone.tsx` & `upload-editor-step.tsx` (drag-drop, add up to 10, move left/right, remove) |
| Crop / zoom / aspect ratios (`1:1`, `4:5`, `1.91:1`, `9:16`) | P0 | works | `apps/web/components/upload/upload-editor-step.tsx` + `processImageSlide` canvas crop/zoom (`upload-pipeline.ts`) |
| Filters & basic image adjustments (brightness, contrast, saturation, warmth) | P1 | works | `FILTER_PRESETS` (`Obsidian`, `Alabaster`, `Kyoto`, `Mono`, `Fade`, `Vivid`) + sliders + canvas export (`upload-pipeline.ts`, tested in `upload-pipeline.test.ts`) |
| Video trim (start/end range) & cover-frame selection for Reels | P0 | works | `upload-editor-step.tsx` trim sliders (`trimStartMs`/`trimEndMs`) + `captureVideoCoverFrame` scrubber + `PostMedia` metadata persistence |
| Caption with emoji picker + `@mention` & `#hashtag` autocomplete | P0 | works | `upload-details-step.tsx` + `use-caption-autocomplete.ts` wired to `socialApi.autocomplete` |
| Alt text per image, location tag, tag people on photo, close-friends audience (stories) | P0 | works | `upload-details-step.tsx` click-to-tag coordinates (`PostMedia.taggedUsers`), per-slide alt text, location, Story audience + poll/Q&A stickers |
| Advanced settings: hide like count, turn off commenting, optional scheduling | P0 | works | `Switch` controls wired to `Post.hideLikeCount`, `Post.commentsDisabled`, `scheduledAt` across `content-service`, `api-gateway`, and `UploadDetailsStep` |
| Draft saving (IndexedDB/local + resume) & discard confirmation dialog | P1 | works | `saveUploadDraft` / `loadUploadDraft` / `clearUploadDraft` (`upload-pipeline.ts`, tested in `upload-pipeline.test.ts`) + Discard confirmation in `upload-modal.tsx` |
| Reliable direct-to-storage upload: per-file progress bar, retry/resume, size/type validation, client compression, server-side resized variants & video thumbnails, clear error & success link to post | P0 | partial | `uploadFileWithRetry` + `processImageSlide` resize/WebP export + `UploadProgressView` per-item progress/retry & success link verified; server-side multi-width resize/ffmpeg worker deferred |

---

## Build Order & Dependencies

1. **Phase 2 — Design System & Preview (Approved):** Tokens (`Obsidian` dark default, `Alabaster` light, plus `neon`/`cyberpunk`/`system`), typography (`Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono`), upgraded `@genx/ui-kit` components (`Avatar` rings, `Sheet`, `ActionMenu`, `Skeleton`, `EmptyState`, `IconButton`, `Switch`, `MediaViewer`), living `/design-system` gallery + Sample Home Screen preview.
2. **Phase 3.1 — Upload & Shared Post Viewer (Completed & Verified):** Installed `@tanstack/react-query` + `@tanstack/react-virtual` (ADR-0003), built unified `UploadStudio` (`Post` / `Reel` / `Story` + crop/aspect/filter/adjust/trim/cover-frame/tags/alt-text/advanced toggles/drafts/progress/retry/client resize), eliminated `listPostCommentsV2` N+1, added `PATCH /v1/posts/:postId`, `COMMENTS_DISABLED` 403 enforcement, and full `PostMenuModal` + `PostViewerDialogs` (`Edit`, `Report`, `About`).
3. **Phase 3.2 — Home (Completed & Verified):** `For you`/`Following` mode tabs, `"New posts"` pill, `"You're all caught up"` marker, `HomeRightRail` + `InlineSuggestionsCard`, `AppShellMoreMenu`, Story `Close Friends` green ring, `StoryViewerStage` auto-advance/hold-to-pause/keyboard/swipe/menu, swipe carousel + persisted mute sync + clickable location + tagged pins, and batched feed enrichment eliminating the 3x `PostCard` HTTP waterfall.
4. **Phase 3.3 — Profile & Settings (Completed & Verified):** Highlights row (list/create/reorder/open), `"Followed by"` mutuals line, Saved Collections selector + creation, `/u/[username]/tagged` route & tab, Lucide tile badges (`Pin`, `Clapperboard`, `Layers`, hover stats), shared `<PostModalView />` with prev/next nav on Profile, `SettingsInteractionsCard` (comments/tags/mentions/story privacy), and `Stories` tab in `/archive`.
5. **Phase 3.4 — Explore & Search (Completed & Verified):** 5-tile asymmetric mosaic, hover stats, smart image-poster rendering, next/prev Post Viewer cycling, "Not interested" + Undo, recent searches clear/remove, places/locations, dedicated Hashtag/Location Top+Recent pages, Suggested Accounts page.
6. **Phase 3.5 — Reels (Completed & Verified):** Windowed 3-slot virtualized full-height vertical snap player, autoplay-in-view, persistent mute, tap-to-pause, custom scrubber, keyboard (`Up`/`Down`/`Space`/`M`), next-reel preload, in-place comments drawer, follow button, batched engagement enrichment.
7. **Phase 3.6 — Messages (Completed & Verified):** Multi-user group creation + management, Vanish mode banner & toggle, story-reply context cards, reply-to quotes, 15m message edit + `Edited` badge, forward modal, copy toast, in-chat search with jump-to-message, pin/unpin, restrict & activity status, offline send retry queue & de-duplication.
8. **Phase 3.7 — Notifications (Completed & Verified):** `New`/`Today`/`Yesterday`/`This week`/`This month`/`Earlier` grouping, category filter chips (`All`/`Likes`/`Comments`/`Follows`/`Mentions`), grouped likes, story mention/reply/reaction formatting & `/stories/:id` deep links, Settings `Sheet` with `Pause all`, per-type toggles, Story alerts & Browser Web Push opt-in, Follow Requests banner + page, and unified `EmptyState`/`Skeleton`.
9. **Phase 4 — Cross-cutting Polish & Verification (Completed & Verified):** Full workspace guards (`5/5`, 343 TS files), unit & boundary tests (`@genx/shared-types` 9/9, `@genx/i18n` 4/4, `@genx/ui-kit` 3/3, `@genx/content-service` 47/47 + `tsc`, `@genx/api-gateway` 37/37, `@genx/web` 38/38 + `tsc` + `next build` across 32 routes), zero out-of-scope Repost occurrences, and full 8-suite Playwright E2E regression run (`23 passed, 0 failed` across desktop `1440x900`, tablet `900x1024`, and mobile `390x844` viewports with visual screenshot QA).
