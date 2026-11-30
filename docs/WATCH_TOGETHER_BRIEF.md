# GenX Watch Together — Product Research, Architecture & Engineering Brief

> **Branch:** `feat/watch-together`
> **Mission:** Private, invite-only YouTube watch rooms with sub-second synced playback, DM invite cards + real-time notifications, immersive full-screen viewing with floating chat, LiveKit SFU voice & draggable camera tiles, built to scale horizontally toward 100,000 concurrent users.

---

## 1. Competitive Research Summary

We studied **Rave**, **Teleparty (Netflix Party)**, **Discord Watch Together**, **Watch2Gether**, **Scener**, and **Kast** to identify what makes co-viewing feel effortless and what causes users to abandon rooms:

| Product | What Users Love | Top User Complaints | Takeaway for GenX |
|---|---|---|---|
| **Rave** | True mobile-first couch feel; built-in voice + text over video; instant room entry | Laggy mirrored webviews; noisy public discovery clutter; frequent sync drift on cellular | Keep rooms **100% private invite-only**; use official YouTube IFrame API (never proxied webviews) + automatic drift correction |
| **Teleparty** | 1-click link simplicity; playful emoji reactions & avatars | Paywalls on core features; no built-in voice/video chat; broken extensions on mobile | Native web experience (zero extensions), free core voice/camera/chat built right inside GenX |
| **Discord Watch Together** | Seamless voice/camera integration; collaborative YouTube queue where friends add videos | Sync drift after brief Wi-Fi drops; clunky mobile queue UI | Include a clean **Up-Next YouTube Queue** + automatic **NTP clock-offset + playbackRate soft sync** |
| **Scener** | Virtual theater feeling with live webcams & host controls | Massive CPU/RAM usage (overheating laptops when running HD video + many webcams); friction to onboard friends | Cap simultaneous active cameras at **6**, enable **LiveKit Simulcast + Dynacast** (180p/360p/540p adaptive layers), and keep camera/mic OFF by default |
| **Watch2Gether** | Fast link pasting; clean lightweight UI | Intrusive ads; voice overlap/echo when watching on speakers | Separate **Video Volume** and **Voice Volume** sliders, strict WebRTC **AEC/NS/AGC** echo cancellation, zero ads outside YouTube's official player |

---

## 2. Prioritized Feature Specification

### P0 — Mandatory Launch Features (All Implemented)
1. **Private Invite-Only Rooms:** Authenticated normal users create private rooms (`isPrivate = true`); non-invited users cannot discover, read, or join rooms (`403 ROOM_INVITE_REQUIRED`). Creator is initial host. Guest/anonymous accounts are blocked (`403 NORMAL_ACCOUNT_REQUIRED`).
2. **DM Invite Cards:** Host invites any messageable user from inside the room (multi-select picker with search + recent chats + followers, respecting blocks and `watchInvitePolicy`). Delivers a rich `WATCH_INVITE` DM card (`"[name] invited you to watch together"`) with **Join** and **Ignore** actions; card updates live to `Joined`, `Ignored`, `Expired`, or `Room ended` and disables stale actions.
3. **Real-Time Notifications:** Invited users simultaneously receive a `WATCH_INVITE` notification in GenX's real-time notification system (`notification:new` Socket.io + `/notifications` inbox) with direct click-through joining the same invite flow and syncing the DM card state.
4. **Synchronized YouTube Playback:** Official YouTube IFrame Player API (`https://www.youtube.com/iframe_api`) with server-authoritative timeline (`version`, `status`, `positionMs`, `playbackRate`, `serverTimestampMs`), client NTP-style clock-offset calibration, invisible soft drift correction (`0.35s–1.8s` via `setPlaybackRate`), hard seek (`>= 1.8s`), buffering indicators, late-join catch-up, and host-configurable control mode (`HOST_ONLY` vs `EVERYONE`).
5. **Immersive Full-Screen Room:** Opens in full-screen / full-viewport theater mode with smooth entry/exit transitions, auto-hiding chrome (`3.2s` idle), clear Exit Fullscreen & Leave Room actions, and full functionality while in full screen.
6. **Room Text Chat & Participants List:** Sanitized real-time text chat persisted in Postgres (late joiners receive full history via keyset cursor pagination) plus live participants roster showing Host crown, mic/cam status, speaking state, and safety actions.
7. **Full-Screen Floating Chat Overlay:** When full screen with chat drawer closed, typing any printable key (or pressing `T`) opens a sleek bottom-left floating composer (`Enter` sends, `Esc` dismisses). Incoming messages render as non-blocking, readable translucent bubbles over the video and fade out after `6.5s`.
8. **Voice Chat:** Mic OFF by default; explicit permission & mute/unmute toggle; live speaking ring per participant; independent **Video Volume** and **Voices Volume** sliders; WebRTC `echoCancellation`, `noiseSuppression`, `autoGainControl`; input/output device selector; graceful permission/busy/unplugged handling.
9. **Camera Tiles:** Camera OFF by default; live participant camera tiles visible alongside or floating over full-screen video in a draggable, resizable (`Compact / Medium / Large`), collapsible overlay; never stored or recorded.
10. **Sidebar & Navigation Placement:** `"Watch Together"` directly below `"Play"` in GenX's sidebar (matching Play's separated world group), functional in expanded sidebar, collapsed icon rail, and mobile navigation, with complete English & Hindi (`en` / `hi`) strings.

### P1 — High-Value Features Selected for GenX (Implemented in Phase 3)
- **Shared YouTube Video Queue / Up-Next Playlist:** Paste any YouTube link/ID inside the room to play immediately or queue next, with auto-advance on video end.
- **Floating Emoji Reaction Bursts:** One-tap reactions (`🔥 😂 ❤️ 😮 👏 😭`) floating smoothly across the video (rate-limited and respects `prefers-reduced-motion`).
- **Host Controls:** Toggle `Host Only` / `Everyone` playback control, lock/unlock room, remove/kick or ban disruptive members, transfer host, or end room for everyone.
- **Now Playing Bar & Sync Health Pill:** Live video title, sync drift indicator (`Synced · 42ms`), and 1-click Resync button.
- **Room Ambience Themes:** `Midnight`, `Cinema Gold`, `Sunset Glow`, `Lo-Fi Dusk`.
- **Keyboard Shortcuts + Help Modal (`?`):** `Space` play/pause, `←`/`→` ±5s, `F` fullscreen, `M` mic, `V` camera, `C` chat panel, `T`/type for floating chat.
- **In-Room Safety & Privacy Setting:** Report user (`/v1/trust/reports`) & Block user (`/v1/users/:id/block`) inside room; new Settings → Privacy control: **Who can invite me to Watch Together** (`Everyone`, `People I follow`, `Nobody`).

### P2 — Intentionally Excluded (and Why)
- **Netflix / Disney+ / Prime Sync:** Requires desktop browser extensions, breaks mobile web, and violates platform DRM/ToS without official embed APIs.
- **Screen Sharing:** High SFU egress bandwidth cost, copyright/DRM black-screen issues on streaming apps, and poor mobile UX.
- **Uploaded / Proxied Video Files:** Violates YouTube ToS if used for YouTube content and adds heavy CDN egress/storage liability.
- **Room Recap Video Clips / AI Co-Host:** Adds non-core latency/cost without improving core friend co-viewing reliability.

---

## 3. Technology Decisions & 100,000-User Scale Economics

| Layer | Technology Choice | Why Chosen & Multi-Instance Readiness | Cost & Limit Model (~100k Concurrent Users) |
|---|---|---|---|
| **Video Playback** | **YouTube IFrame Player API** (client-side) | 100% YouTube ToS compliant; YouTube CDN delivers 100% of HD video bandwidth at `$0` GenX egress cost. | `$0` media bandwidth; no YouTube Data API quota required for URL/ID playback + oEmbed title lookup. |
| **Room Authority & Persistence** | **PostgreSQL (`watch-service` Prisma)** | Durable rooms, members, invites, bans, optimistic-versioned playback state, queue, and cursor-paginated chat history. Zero in-process-only domain state. | Neon/managed Postgres scales via read replicas + PgBouncer connection pooling (`~$69–$250/mo` at scale). |
| **Realtime Sync, Chat & Reactions** | **Socket.io + `@socket.io/redis-adapter`** (extending existing GenX `messaging-service` realtime bus) | Reuses every user's existing authenticated WebSocket; Redis Pub/Sub fans out sub-50ms sync/chat across horizontally scaled nodes without consuming WebRTC minutes for text-only rooms. | Upstash/managed Redis Pub/Sub + stateful Socket.io pods (`~$150–$400/mo` for 100k concurrent sockets across 8–10 pods). |
| **Voice & Camera SFU** | **LiveKit SFU (`livekit-client` + `jose` JWT tokens)** (reusing existing GenX `LIVEKIT_URL/API_KEY/API_SECRET`) | Industry-standard open-source SFU with **Simulcast + Dynacast**, built-in **TURN/TLS over port 443** for college/corporate firewalls, automatic ICE restart on network/sleep recovery. Connects **on-demand** only when a participant enables mic/cam or someone in the room has active media. | **LiveKit Cloud:** Build tier `$0/mo` (5k participant mins, hard cap); Ship `$50/mo` (~150k mins); Scale `$500/mo` + `$0.0005–$0.004/min`. At 100k concurrent users (assuming ~15% active media), **self-hosting open-source LiveKit** on bare-metal/cloud VMs cuts SFU cost by ~70–80% while keeping identical client/token code! |
| **Rate Limiting & Room Cleanup** | **Redis-backed sliding counters + periodic inactivity sweeper** | Shared across all backend replicas; cleans up empty rooms immediately and idle rooms after `30 min`, automatically expiring pending invites. | Included in Redis instance; zero memory leak across restarts. |

### Room Capacity & Abuse Guardrails
- **Max Participants / Room:** `12` (clearly displayed as `N / 12` in room & invite picker).
- **Max Simultaneous Active Cameras:** `6` (enforced server + client with clear toast/tooltip when cap is reached).
- **Max Simultaneous Unmuted Mics:** `8`.
- **Max Queue Items:** `25`.
- **Rate Limits:** Invites `15 / 10 min`, Chat `20 / 10 s`, Reactions `12 / 10 s`, Room Creation `10 / hour`.
- **Invite TTL:** `2 hours` (or immediately invalidated on room end, kick/ban, or block).

---

## 4. Edge-Case Handling Matrix

| Edge Case | Handling Strategy |
|---|---|
| **Unembeddable / Age-Restricted / Removed / Region-Blocked YouTube Video** | YouTube `onError` (`2`, `5`, `100`, `101`, `150`) renders a friendly inline recovery card explaining why playback is blocked, with 1-click **"Skip to Next in Queue"** or **"Pick Another Video"** (host/permitted users). |
| **Network Drop / Laptop Sleep / Tab Switch** | Socket.io auto-reconnect re-joins `watch:<partyId>`, re-runs NTP clock offset ping, pulls authoritative `GET /v1/watch/parties/:partyId`, and resyncs YouTube timeline; LiveKit performs automatic ICE restart & track re-subscription. |
| **Autoplay Policy Blocked by Browser** | On late-join to a `PLAYING` room, if browser blocks unmuted autoplay, starts muted with a sleek prominent **"Tap to Unmute Video"** pill over the player while staying 100% synced in time. |
| **Host Leaves Room** | If other active members remain, automatically promotes the earliest-joined active member to `HOST` (broadcasting system message + host badge update); if host was the last member (or clicks "End Room for Everyone"), transitions room to `ENDED` and expires all pending invites. |
| **Everyone Leaves / Inactivity** | Last member leaving ends the room immediately; background sweeper ends any room with zero activity for 30 minutes and marks pending invites `ROOM_ENDED`. |
| **Mic/Cam Permission Denied, Busy, or Unplugged** | Catches `NotAllowedError`, `NotReadableError`, `NotFoundError`, and listens to `navigator.mediaDevices.ondevicechange`, showing non-blocking clear guidance without disrupting video playback or chat. |
| **Abuse, XSS & Access Control** | Non-invited users receive `403 ROOM_INVITE_REQUIRED` on GET/join/chat/sync/media-token/socket-join; banned users receive `403 ROOM_BANNED`; chat text is stripped of HTML/control chars and rendered exclusively via escaped React text nodes; blocked users cannot invite or be invited; guest accounts receive `403 NORMAL_ACCOUNT_REQUIRED`. |
| **No LiveKit Credentials in Local/Test Env** | Graceful feature-flag behavior (`ENABLE_LIVEKIT`): room sync, YouTube playback, DM invites, notifications, and chat work 100% independently; voice/camera shows a clear "Media server unavailable" fallback pill or local device preview mode in tests without crashing. |

---

## 5. Database Migrations (Additive & Reversible — NOT Run Against Production `.env`)

1. **`services/watch-service/prisma/migrations/20261201010000_watch_together_rooms_invites_queue/migration.sql`**
   - Adds private room columns (`isPrivate`, `roomState`, `controlPolicy`, `locked`, `theme`, `livekitRoomName`, `lastActivityAt`, `endedAt`, `queue`) to `WatchParty`.
   - Adds participant metadata/media state columns (`role`, `username`, `displayName`, `avatarUrl`, `micEnabled`, `camEnabled`, `active`, `leftAt`) to `WatchPartyMember`.
   - Adds sender metadata/kind columns to `WatchPartyChat`.
   - Creates `WatchPartyInvite` and `WatchPartyBan` tables with indexes.
2. **`services/trust-admin-service/prisma/migrations/20261201010500_watch_invite_policy/migration.sql`**
   - Adds `watchInvitePolicy VARCHAR(16) NOT NULL DEFAULT 'EVERYONE'` to `PrivacySettings`.

*Exact production `prisma migrate deploy` commands and full SQL rollback steps will be included in the final delivery report.*
