# Voice Rooms ("The Aether Realm") — Build Progress Tracker

- **Branch:** `feat/voice-rooms` (local only — NOT pushed, NOT merged into `main`)
- **Current Phase:** Built, Verified (Unit + Integration + 6-Account Playwright E2E + Economy Exploit Suite + Visual QA), Feature Flag OFF by Default
- **Last Updated:** 2026-12-01

## Voice Rooms Done
- [x] Research brief authored in `docs/VOICE_ROOMS_BRIEF.md`
- [x] Shared schemas & economy config in `packages/shared-types/src/{voice-economy-config.ts,voice-rooms.ts}`
- [x] Dedicated microservice `services/voice-service` (port `3014`, additive reversible migration `20261203010000_voice_rooms_v1_core`, NOT run against prod DB)
- [x] Gateway routes (`routes/voice-rooms-profile.ts`, `routes/voice-rooms.ts`), Socket.io realtime (`services/messaging-service/src/{voice-realtime.ts,routes-voice-internal.ts}`), secondary runner & `render.yaml` (`ENABLE_VOICE_ROOMS: "false"`)
- [x] EN + HI translations in `packages/i18n/src/locales/{en,hi}.ts`
- [x] Feature-flagged `"Voice Rooms"` sidebar/collapsed-rail/mobile entry directly below `"Watch Together"`
- [x] Portal entry/exit, 18+ Safety Gate, Voice Onboarding (with circular photo cropper & +200 welcome coins), Live Lobby, Rankings, Missions/Gift History/Coin Ledger, Open Seats & Circle (`5♂ / 5♀`) seat stage, Partner/Bestie Bonds & Co-Seat, LiveKit audio engine + local preview fallback, Gift Drawer & Canvas2D celebrations, Profile/Moderation Card, Room Settings & Listeners Drawer
- [x] Full verification green after final edits: `guards`, `shared-types`, `voice-service`, `messaging-service`, `api-gateway`, `i18n`, `web lint`, `web test`, `web build`, and isolated 6-account Playwright E2E + exploit verification (20 screenshots visually inspected).

---

# Watch Together — Build Progress Tracker

- **Branch:** `feat/watch-together-v2` (branched from `main` `a8ed77c`; committed locally — NOT merged or pushed)
- **Current Phase:** Watch Together V2 Built & Verified Locally (Visual QA + 5-Account E2E 12/12 PASS)
- **Last Updated:** 2026-12-01

## V2 Upgrade Done (`feat/watch-together-v2`)
- [x] Audited v1 screenshots & authored `docs/WATCH_TOGETHER_V2_BRIEF.md`
- [x] Authored additive, reversible Prisma migration (NOT run against prod Neon):
  - `services/watch-service/prisma/migrations/20261202010000_watch_together_v2_lobby_privacy_moderation/migration.sql`
- [x] **Live Discovery Lobby (`WatchLobby`, `WatchLobbyPublicSection`, `WatchLobbyCard`, `WatchCreateModal`):**
  - Prominent Quick Start + modal (`PRIVATE | FRIENDS | PUBLIC` picker, YouTube search/paste, optional advanced settings)
  - Real-time `Invited` (with Join/Ignore), `My rooms` (Reopen/End), `Friends watching`, and keyset-paginated `Public rooms` (16:9 thumbnails + gradient fallback, host, avatar stack/count, live duration, active mic badge, tags, language, sort, search)
  - Lobby YouTube search bar (3-tier: URL+oEmbed -> optional YouTube Data API v3 w/ 10m cache -> embeddable curated catalog)
  - Loading skeletons, designed empty states, retryable error state, offline banner, and `ANONYMOUS` view-only public viewing
- [x] **Redesigned Room, Seamless YouTube Chrome & Ambient Panel:**
  - Minimal floating auto-hiding top bar, clean YouTube player without clashing center badges, collapsible ambient right panel with pinned Now Playing card, Chat (`@mentions`, emoji picker, slash command picker, system lines), People (Host/Mod badges, raised hands queue, local mute-for-me, per-person volume slider, moderation, report/block), Queue (search+paste, upvote, reorder, vote-skip, Up Next countdown), and Room settings/privacy/revocable share link
- [x] **WhatsApp/FaceTime Camera & Mic Rebuild:**
  - Removed old `"Cameras (1)"` box & `S/M/L` controls completely
  - Mirrored draggable corner-snapping self-view tile (hideable) + draggable corner-snapping remote tiles (`ResizeObserver`-synced across fullscreen & sidebar toggles, collapse to avatar pill, pin, click to enlarge, pulsing green speaking rings for camera-off speakers)
  - Auto-hiding round call-style floating dock (Mic / Raise Hand, Camera, Quick Tricks/Reactions, Devices & Audio Settings) + optional Push-to-Talk (`Hold V`)
- [x] **Couple Secret Tricks (Slash-Command Canvas Effects):**
  - `/` autocomplete menu with previews + 8 public commands (`/kiss`, `/hug`, `/hearts`, `/petals`, `/confetti`, `/note`, `/stars`, `/popcorn`) + 4 hidden unlockable secrets (`/moonlight`, `/butterfly`, `/heartbeat`, `/fireworks`)
  - Synchronized 60fps canvas animations, Web Audio chimes (muteable), anti-spam (`3 / 15s`), `prefers-reduced-motion`, user `Full / Subtle / Off` setting
- [x] **Public-Room Safety & Moderation:**
  - `HOST`, `MODERATOR`, `GUEST` hierarchy, Stage Approval (`STAGE_APPROVAL` default on public rooms) + Raise Hand, Slow Mode (`0/5/15/30s`), Lock Room, Clear Chat, Kick/Ban, live privacy tightening with optional `evictUnauthorized`, XSS/profanity/spam-link sanitizer, bilateral block exclusion (`GET /v1/relationships/watch-context`), anti-spam public hosting (`1` active public room/host, `5/hr`, configurable min account age `24h`), `12`-person room cap, and `ANONYMOUS` view-only mode
- [x] **Verification & Visual QA:**
  - `corepack pnpm guards`: **5/5 PASS** (441 TS source files)
  - `@genx/watch-service`: **5/5 PASS** (privacy isolation, bilateral blocks, revocable codes, live eviction, moderation, slow mode, XSS/profanity, guest view-only, account-age guard, effect rate limit, 13th-user `ROOM_FULL`, keyset pagination)
  - `@genx/api-gateway`: **41/41 PASS**; `@genx/i18n`: **4/4 PASS**; `@genx/messaging-service` + `@genx/user-service` unit tests: **PASS**
  - `@genx/web`: `lint` PASS, **56/56 PASS**, `next build` **32/32 routes PASS**
  - Isolated 5-account Playwright E2E (`tests/e2e/run-watch-together-v2-verification.ts`): **12/12 PASS**, `0` page errors across all 5 sessions, sync drift `83ms` (Bob) / `179ms` (Charlie), public lobby live update `568ms`, invite lobby card `1969ms`, canvas effects `60 FPS`, visual QA reviewed & polished at `1440px`, `1920px`, and `390px` mobile.

## V1 Foundation Done (Merged to `main`)
- [x] Created branch `feat/watch-together` from `main`
- [x] Audited existing `watch-service`, `call-service` (LiveKit JWT), `messaging-service` (DMs, `share-service`, `notification-v2`, Socket.io + Redis adapter), `trust-admin-service` (PrivacySettings), `api-gateway`, `packages/i18n`, and `apps/web/components/app-shell.tsx`
- [x] Completed competitive & technical research (Rave, Teleparty, Discord Watch Together, Scener, Watch2Gether, YouTube IFrame API drift sync, LiveKit SFU simulcast/pricing, 100k-user scale & bottlenecks)
- [x] Authored `docs/WATCH_TOGETHER_BRIEF.md`
- [x] **Phase 2A (Backend & Schemas):**
  - Added strict Zod schemas & YouTube URL parser in `packages/shared-types/src/watch-together.ts`
  - Authored additive, reversible SQL migrations (NOT run against prod DB):
    - `services/watch-service/prisma/migrations/20261201010000_watch_together_rooms_invites_queue/migration.sql`
    - `services/trust-admin-service/prisma/migrations/20261201010500_watch_invite_policy/migration.sql`
  - Built private invite-only `watch-service` (rooms, invites, bans, host transfer, sync authority, Up-Next queue, chat history, moderation, media caps, LiveKit JWT tokens, Redis/memory rate limiter, XSS sanitizer, inactivity auto-cleanup)
  - Extended `trust-admin-service` with `watchInvitePolicy` (`EVERYONE | FOLLOWING | NOBODY`, teen default `FOLLOWING`)
  - Extended `messaging-service` with `WATCH_INVITE` DM card delivery, real-time notifications, live invite status sync (`ACCEPTED | IGNORED | EXPIRED | ROOM_ENDED`), and Socket.io `watch:*` room authorization & broadcasts
  - Added `api-gateway` orchestration routes (`watch-together.ts`, `watch-together-invites.ts`, `media-realtime.ts`) with block/privacy enforcement and full integration tests
- [x] **Phase 2B & Phase 3 (Frontend UI, Sync, Voice & Cameras):**
  - Placed `"Watch Together"` directly below `"Play"` in expanded sidebar, collapsed icon rail, and mobile header (`app-shell-worlds.tsx`, `app-shell.module.css`)
  - Built Watch Together lobby, room creation, and Invite Picker (search + recent DMs + followers)
  - Built `DmWatchInviteCard` with Join/Ignore actions, YouTube thumbnail, and live status transitions, plus Notification click-through & Join action syncing DM card state
  - Built official YouTube IFrame Player API sync engine (`youtube-sync-player.tsx`, `watch-sync.ts`) with NTP 3-ping clock calibration, soft rate nudging (snapped to YouTube's supported rates), seek-buffer cooldown, late-joiner `start` sync, friendly error recovery (`2/5/100/101/150`), and `HOST_ONLY | EVERYONE` permission model
  - Built full-screen immersive theater with auto-hiding controls, Exit Fullscreen + Leave Room, persisted chat history (`limit=50`) + participants list, and full-screen floating chat (type directly -> Enter sends optimistically -> Esc dismisses; incoming non-blocking bubbles fade after `6.5s`)
  - Built LiveKit SFU voice & camera engine (`watch-media-engine.ts`, `watch-camera-overlay.tsx`, `watch-devices-modal.tsx`): mic/cam OFF by default, WebRTC AEC/NS/AGC, speaking indicators, separate Video & Voices volume + auto-duck, device selector, draggable/resizable (`S/M/L`)/hideable camera tiles inside full screen, lazy SFU connect, graceful fallback when `LIVEKIT_URL` is unconfigured
  - Built P1 extras: Up-Next queue + auto-advance, floating emoji reaction bursts, host controls (control policy, lock room, mute voice, kick, ban, transfer host, end room for all), room ambience themes (`MIDNIGHT | CINEMA | SUNSET | LOFI`), keyboard shortcuts modal (`?`), in-room Report/Block, `watchInvitePolicy` setting in `/settings`, and complete EN + HI translations in `@genx/i18n`
- [x] **Phase 4 (Verification & Visual QA):**
  - `pnpm guards` 5/5 PASS (419 TS source files)
  - `@genx/shared-types` `tsc` PASS; `@genx/i18n` 4/4 PASS
  - `@genx/watch-service` `tsc` + 2/2 PASS; `@genx/trust-admin-service` `tsc` + 2/2 PASS; `@genx/messaging-service` `tsc` + 31/31 PASS (6 DB-dependent skipped without prod `.env`); `@genx/api-gateway` `tsc` + 39/39 PASS
  - `@genx/web` `next build` (32/32 routes) + `tsc` + 52/52 PASS + `lint` PASS
  - Isolated 3-account (4-session + mobile + un-intercepted official YouTube compliance) Playwright E2E suite: **12/12 PASS**:
    - `officialYouTubeIframeVerified: true`, `clientPageErrors: 0`
    - Late-joiner sync drift: Bob `206ms`, Charlie `570ms`
    - Post-seek (120s) sync drift: Bob `205ms`, Charlie `13ms`
    - 3G throttled (250ms RTT, 750kbps) sync drift: Bob `307ms`
    - Chat end-to-end latency: `243ms`
    - Rate limit `429` verified: `true`
    - Mobile (`390×844`) horizontal overflow: `0px` (both lobby and room)

## Production Notes
- Production `.env` databases were NEVER touched. Additive SQL migrations must be applied manually during release (`prisma migrate deploy` for `watch-service` and `trust-admin-service`).
- For live multi-user SFU voice/video relays in production, configure `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` on `watch-service` (without them, rooms remain 100% usable for YouTube sync + chat + reactions with a clear dismissible notice banner).
- Branch `feat/watch-together` is committed locally only — NOT pushed and NOT merged into `main`.
