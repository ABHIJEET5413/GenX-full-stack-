# GenX Watch Together V2 — Audit, Research & Studio Upgrade Brief

> **Branch:** `feat/watch-together-v2` (branched from `main`, never pushed/merged automatically)
> **Goal:** Elevate GenX Watch Together from a functional form-and-panel utility into a Rave-level social viewing lounge with live discovery (Invited, Friends, Public), 3-tier privacy, FaceTime/WhatsApp-style floating camera/avatar tiles & call controls, synchronized couple slash-command effects, and production-grade public-room safety & moderation — designed to scale cleanly toward 100,000 concurrent online users.

---

## 1. Honest Audit & Critique of Watch Together v1

Auditing the running v1 app and desktop/mobile screenshots (`watch-lobby-desktop.png`, `watch-room-desktop.png`, `watch-room-fullscreen-cams-chat.png`, `watch-lobby-mobile.png`, `watch-room-mobile.png`) surfaced seven concrete gaps:

1. **Form-First, Dead Lobby:** `/watch` opens to a full-height form ("Create private room") next to an empty box ("Your private rooms — No active watch rooms yet"). There is zero discovery, no live presence, no Invited shelf, no Friends Watching rail, no Public rooms directory, and no YouTube search inside the lobby. Even the starter preview box showed an unstyled dark thumbnail slot when the poster failed to populate cleanly.
2. **Debug-Tool Camera Dock:** `WatchCameraOverlay` renders a rigid box titled `::: Cameras (2)` with `[S] [M] [L] [hide]` toggle buttons. It reads like a developer inspector rather than natural rounded video-call tiles. Self-view is locked inside the same grid instead of acting as a mirrored, corner-snapping FaceTime/WhatsApp PiP tile, and camera-off speakers disappear instead of showing attractive floating avatar tiles.
3. **Chunky Top Bar Controls:** The room header packs bulky text pills (`Mic off`, `Camera off`, `Invite friends`, `Leave room`) across the top edge and remains visibly heavy outside full screen. Mic and camera toggles belong in a compact, round call-style dock with clear speaking animations and a lightweight devices/settings popover.
4. **YouTube Overlay Clash:** Placing a centered dark pill (`Paused · Click or press Space to play`) at `top: 50%; left: 50%` collides directly with YouTube's own play icon, title bar, and video poster text (especially obvious on mobile). Controls must sit seamlessly *around* the official YouTube IFrame without obscuring YouTube branding or clashing with the center canvas, and auto-fade while watching.
5. **Sidebar Feels Attached, Not Shared:** The right panel lacks a pinned "Now Playing" card with video thumbnail/host/privacy status, `@mention` and emoji picker support in chat, queue voting/reordering/search, and per-person local volume/mute controls.
6. **Private-Only Model & Thin Moderation:** v1 supports only private rooms and a single `HOST` role. There is no `FRIENDS` or `PUBLIC` privacy tier, no live privacy switching, no Moderator role, no slow mode, no chat filter/clear-chat, no Stage/Raise-Hand protection against public mic/cam trolling, and no safe view-only path for guests in public rooms.
7. **Missing Delight / Couple Interactions:** Only 6 static emoji taps exist. Adding a tasteful, synchronized slash-command effect system (`/kiss`, `/hug`, `/hearts`, `/petals`, `/confetti`, `/note`, `/stars`, `/popcorn`, plus hidden easter eggs) transforms private/couple rooms into a memorable hangout.

---

## 2. Competitive & UX Research Synthesis

| Area | Benchmarks Studied | Key Takeaways Applied to GenX V2 |
|---|---|---|
| **Home / Discovery Lobby** | Rave, Twitch/Discord Browse | Lead with live social energy: **Invited** pinned at top (real-time Join/Ignore), **My Active Room** resume card, **Friends Watching** carousel, and a filterable/searchable **Public Rooms** 16:9 visual grid with thumbnails, live timers, overlapping avatar stacks, tags, and instant **Start a Room** modal (< 3s flow). No third-party streaming clutter — pure YouTube focus. |
| **Privacy & Social Graph** | Rave, Discord, Instagram Close Friends | Three crystal-clear modes: **Private** (invite-only), **Friends** (*people the host follows*, plus explicitly invited users — safer for young/popular creators than exposing rooms to arbitrary followers!), and **Public** (listed in lobby, anyone can join). Live privacy switching from inside the room updates discovery instantly and offers optional removal of unauthorized visitors when tightening privacy. |
| **Voice & Camera UX** | WhatsApp, FaceTime, Discord Voice | Floating, rounded PiP tiles with **magnetic corner snapping** so tiles never cover controls or floating chat. Mirrored, optional self-view; draggable/collapsible/pinnable remote tiles that expand on tap; camera-off participants on mic show crisp floating avatar tiles with pulsing **speaking rings**. Compact round call buttons (Mic, Camera, Devices popover, optional Push-to-Talk) that auto-hide with chrome when idle. |
| **Public Room Safety** | Discord Stage, Rave, Twitch Chat | **Stage Approval** default for Public rooms: strangers enter muted as Listeners and tap **Raise Hand** to request speaking/camera access; Host or Moderators approve/revoke. Roles (`Host`, `Moderator`, `Participant`) with Mute, Kick, Ban, Slow Mode (`Off/5s/15s/30s`), Chat Filter, Lock Room, and Clear Chat. Bilateral block enforcement hides rooms in both directions. Guest (`ANONYMOUS`) accounts may view Public rooms as **view-only** (no hosting, speaking, chatting, or private access). |
| **Couple & Playful Effects** | Apple iMessage Screen Effects, Telegram Effects, Digital Touch | Slash-command palette (`/`) with live preview icons, friendly unknown-command hints, and discoverable secret easter eggs (`/moonlight`, `/butterfly`, `/heartbeat`, `/fireworks`). Single-canvas 60fps particle renderer (`pointer-events: none`, center stays clear, < 3s duration), rate-limited (`3 / 15s`), respects `prefers-reduced-motion`, plus user toggle (**Full / Subtle / Off**) and subtle Web Audio synthesized chimes (mutable). |

---

## 3. Architectural Plan & Key Decisions

### 3.1 Privacy & Access Rules (Server-Enforced)
- **`PRIVATE`:** Only host, active members, users with a valid non-expired `PENDING`/`ACCEPTED` invite, or users presenting an active, non-revoked host-generated `shareCode` (logged in, not blocked/banned/locked). **Never** appears in Public or Friends lobby listings.
- **`FRIENDS`:** Visible in "Friends Watching" and joinable by users whom **the host follows** (plus invited users). Explicitly explained in UI: *"People you follow (and anyone you invite) can see and join."* Never appears in Public lobby listings.
- **`PUBLIC`:** Listed in Public Lobby (keyset-paginated, sortable by `Most active`, `Just started`, `Recently active`, filterable by tag/language/search). Authenticated `NORMAL` users join as full participants (starting as Listeners under `STAGE_APPROVAL`); `ANONYMOUS` guests may browse Public rooms and join strictly as **view-only** (`isViewOnly = true`, zero chat/effects/voice/cam/moderation/queue writes).
- **Bilateral Blocks:** `api-gateway` resolves the caller's `{ friendIds, blockedUserIds }` (both users blocked *by* the caller and users who blocked the caller) from `user-service` and forwards them to `watch-service` on lobby, get, join, and invite calls. Blocked pairs can never discover, inspect, or join each other's rooms.
- **Public Room Anti-Spam:** Max `1` active public room hosted per user, max `5` public rooms created/hour, configurable minimum account age (`WATCH_PUBLIC_MIN_ACCOUNT_AGE_MS`, default `24h` in production, `0` in local dev unless enabled) preventing throwaway spam bots from flooding public discovery.

### 3.2 YouTube Search (100% YouTube ToS Compliant)
- `GET /v1/watch/youtube/search?q=...` runs server-side with 3-tier resolution:
  1. Direct URL/ID detection + official `youtube.com/oembed` metadata fetch (zero quota).
  2. Official **YouTube Data API v3** (`videoEmbeddable=true`, `safeSearch=moderate`) whenever `YOUTUBE_API_KEY` is configured, with 10-minute server cache.
  3. Curated catalog of 40+ verified embeddable YouTube videos across Music/Lo-Fi, Hindi/Bollywood, Trailers/Cinema, Anime, Study, Space/4K, Gaming, and Comedy when `YOUTUBE_API_KEY` is absent — always clearly labeled and paired with instant link pasting.
- Playback strictly uses the official YouTube IFrame Player API; never downloads, proxies, strips ads, or re-streams video.

### 3.3 Scale & Cost Model (~100,000 Concurrent Users)
| Subsystem | Design for 100k Concurrent Users | Cost & Limit Model |
|---|---|---|
| **Lobby Discovery & Pagination** | PostgreSQL indexed keyset pagination (`(roomState, privacy, activeMemberCount DESC, createdAt DESC, id DESC)`) — zero `OFFSET`, zero in-process domain state. Short-TTL Redis cache (`2–3s`) absorbs bursty public lobby reads. | Managed Postgres (Neon Scale / RDS + PgBouncer): ~$120–$300/mo. |
| **Realtime Sync, Chat, Effects & Lobby Push** | Socket.io + `@socket.io/redis-adapter` across stateless gateway/messaging pods. Dedicated `watch:lobby` channel emits compact invalidation/delta hints (`watch:lobby-event`) throttled per room so 100k viewers never flood browsers. | Redis Pub/Sub + 8–10 Socket.io pods: ~$180–$450/mo. |
| **Voice & Camera SFU** | LiveKit SFU with **on-demand connection** (view-only/text-only viewers never open WebRTC peer connections!), **Simulcast + Dynacast** (180p/360p), **TURN/TLS on 443** for restrictive firewalls, hard caps (`6` cams, `8` mics/room). | LiveKit Cloud: Free 5k mins/mo, Ship $50/mo, Scale $500/mo + metered. At 100k concurrent (~10–15% on voice/cam), self-hosted open-source LiveKit on bare-metal/cloud VMs cuts SFU cost ~70–80% (~$600–$1,200/mo). |
| **YouTube Playback & Search** | Video streams directly from YouTube CDN via official IFrame API (`$0` GenX video egress). YouTube Data API v3 gives 10,000 free quota units/day (~100 uncached searches; 10-min Redis caching multiplies effective throughput 20–50x). | `$0` video bandwidth; YouTube Data API quota increase is free upon Google Cloud review. |

### 3.4 Additive & Reversible Database Migration Plan
> **SAFETY:** Zero migrations or writes are run against production `.env` / Neon during development. All local development and 4-account verification run against isolated in-memory / local harness instances.

- **New Migration (`services/watch-service/prisma/migrations/20261202010000_watch_together_v2_lobby_privacy_moderation/migration.sql`):**
  - `WatchParty`: adds `privacy VARCHAR(16) DEFAULT 'PRIVATE'`, `voicePolicy VARCHAR(24) DEFAULT 'OPEN'`, `slowModeSec INT DEFAULT 0`, `chatFilterEnabled BOOLEAN DEFAULT true`, `tags JSONB DEFAULT '[]'`, `language VARCHAR(16) DEFAULT 'en'`, `shareCode VARCHAR(32) UNIQUE`, `activeMemberCount INT DEFAULT 1`, `chatClearedAt TIMESTAMPTZ`, plus keyset discovery index `(roomState, privacy, activeMemberCount DESC, createdAt DESC, id DESC)`.
  - `WatchPartyMember`: adds `canSpeak BOOLEAN DEFAULT false`, `handRaised BOOLEAN DEFAULT false`, `isViewOnly BOOLEAN DEFAULT false`, `chatMutedUntil TIMESTAMPTZ`.
  - `WatchPartyChat`: adds `meta JSONB`.
  - 100% additive with safe defaults; fully reversible via `DROP COLUMN` / `DROP INDEX` statements documented in the final report.

---

## 4. Implementation Sequence
1. **Schema, Shared Contracts & Slash-Command Registry** (`@genx/shared-types`, `watch-service` Prisma + Memory repositories, `user-service` bilateral watch-context endpoint, `api-gateway` lobby/search/moderation/effects/share routes, `messaging-service` lobby realtime events).
2. **Watch Together Home (Live Lobby)** + **Quick Create Modal** + **YouTube Search**.
3. **Redesigned Room Layout** (auto-hiding minimal top bar, seamless YouTube chrome, floating call dock, collapsible ambient sidebar with Now Playing, `@mentions`, emoji picker, queue search/reorder/voting, privacy switcher, moderation controls).
4. **WhatsApp/FaceTime Floating Video & Avatar Tiles** (mirrored corner-snapping self-view, draggable/collapsible/pinnable/enlargeable remote tiles, speaking rings, Push-to-Talk).
5. **Couple Secret Tricks (`WatchEffectsCanvas` + `/` Autocomplete + Web Audio chimes)** with rate limiting, reduced-motion, and Effects Off/Subtle/Full controls.
6. **EN + HI i18n, Automated Unit/Contract Tests, 4-Account Playwright E2E + Abuse Suite + Perf Metrics + Visual QA at 1440, 1920 & 390px.**
