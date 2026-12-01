# GenX Voice Rooms — Research, Architecture & Design Brief

**Branch:** `feat/voice-rooms` (off `main`, behind feature flag `ENABLE_VOICE_ROOMS` / `NEXT_PUBLIC_ENABLE_VOICE_ROOMS`, **OFF by default in production**)
**World Identity:** **Voice Rooms — The Aether Realm** (sidebar badge: `REALM`, accent: celestial gold `#fbbf24` + aurora teal `#2dd4bf`)
**Out of Scope:** Real-money payments/top-ups, cash-out, gambling/gacha/loot boxes, "acquaint"/blind-dating rooms, private DMs inside Voice Rooms, video, third-party music playback, live video streaming, sexual/explicit content.

---

## 1. Competitive & User-Complaint Research

We studied **WePlay**, **Yalla**, **SoulChill**, **Litmatch**, and **Discord Stage** across product mechanics, store reviews, help docs, and user complaints.

### What Makes Social Voice Rooms Compelling
1. **Immediate Social Presence & Visual Stage:** Users judge a room within 2 seconds by seat occupancy, host avatar, speaking wave animations, level badges, and room theme/atmosphere.
2. **Low-Friction Seating Hierarchy:** Clear visual slots (Crown/Host seat, guest seats, optional Partner seat) with instant seat-taking, smooth shifting, host locking/muting, and audience-to-stage requests/invites.
3. **Structured Social Modes:** Open group rooms for chill conversation alongside structured **Circle** layouts (gender-balanced left/right arcs) that create natural group dynamics.
4. **Expressive Non-Verbal Feedback:** On-seat emoji/expression bubbles, seat-targeted gift animations, gift combos (`x2`, `x5`, `x10`), and full-room celebrations make listeners feel active even while muted.
5. **Social Identity & Status Loops:** Distinct **Popularity** (gifts received), prestigious **Level Badges** displayed everywhere, **Partner / Duo Bonds** (linked seats, bond halo, joint room entry), and hourly/daily/weekly rankings give regulars pride and progression.
6. **Fresh Identity Per World:** Separate voice-room profile lets users socialize freely without exposing their real-name main feed or personal follower graph.

### Top User Complaints on WePlay / Yalla / SoulChill (and How GenX Solves Them)
| Common Complaint | GenX Voice Rooms Solution |
|---|---|
| **Pay-to-win & host pressure to spend money** | Zero real-money purchases; generous, balanced **100% free earning loop** (200 welcome coins + daily streak + active room time + participation + missions/milestones). |
| **Toxicity, harassment & minors in adult rooms** | Strict **18+ server-enforced age gate** (locked to account DOB if set; under-18 lockout; `ANONYMOUS` blocked), pinned community rules, PII/link filter, one-tap Report, bilateral Block (silences voice + chat), and main-account-tied platform suspension. |
| **Open-mic chaos, echo & harsh static** | Mic **OFF by default** on taking any seat; WebRTC AEC + Noise Suppression + AGC; LiveKit SFU DTX/RED opus; host/mod per-seat mute & seat lock; local per-user mute & volume controls. |
| **Slow UI, overheating phones & blocking gift overlays** | Lightweight 60fps Canvas2D particle animations (`pointer-events: none`, capped particles, `prefers-reduced-motion` aware) that never block seat controls or chat; zero heavy 3D avatar bloat. |
| **Seat glitches & dropped seats on flaky mobile data** | Atomic server seat locking (race-safe simultaneous grabs), **25-second disconnect grace period** preserving seats through brief drops, and seamless reconnect restoration. |

---

## 2. Feature Matrix (P0 / P1 / P2)

### P0 — Mandatory Core (Built & Verified)
- **Sidebar & Nav:** `"Voice Rooms"` directly below `"Watch Together"` (expanded sidebar, collapsed icon rail, mobile quick bar), gated by `NEXT_PUBLIC_ENABLE_VOICE_ROOMS`.
- **Portal Entry & Exit:** Cinematic dimensional warp entering `/voice` (mutable harmonic Web Audio chord, shorter repeat warp, Skip button, `prefers-reduced-motion` fade, matching exit).
- **Separate Voice Profile + 18+ Gate:** Unique `voiceHandle`, cropped avatar upload (with Sharp validation + moderation hook + R2 storage), locked age (18+ only; locked to main account DOB if set; server lockout on under-18 attempt) & locked gender (`MALE | FEMALE | NON_BINARY | PREFER_NOT_TO_SAY`), safe correction request flow, 7-day username edit cooldown, zero exposure of main GenX profile/presence (`voiceProfileId` only in all public DTOs).
- **Live Discovery Lobby:** Real-time cards (room name, topic, tags, owner avatar/badge, room type, seats filled/total, listener count, language, seated level badges), tabs (`Popular`, `New`, `Circle`, `Following / Recent`), search, language/tag filters, keyset pagination (zero offset), quick Create Room modal, Rankings (`Hour / Day / Week` rooms & people by Popularity), designed loading/empty/error/offline states.
- **Two Room Types & Full Seat Machine:**
  - `OPEN_SEATS`: Host seat (`0`), optional Partner seat (`100`), configurable `6 / 8 / 10` open guest seats, audience.
  - `CIRCLE`: Host crown seat (`0`), optional Partner seat (`100`), **10 circular seats** — left 5 (`1–5`) server-enforced `MALE` only, right 5 (`6–10`) server-enforced `FEMALE` only; inclusive participation for `NON_BINARY` / `PREFER_NOT_TO_SAY` (host crown, partner seat, full listener/chat/gift/coin participation, full seating in Open Seats).
  - Seat actions: take, leave, shift, request + host/mod approve/decline, host invite listener + accept/decline, lock/unlock, mute/unmute, remove, per-seat mic toggle, speaking wave rings, on-seat emoji expressions, simultaneous grab race safety, 25s disconnect grace & reconnect restore.
- **Voice, Chat & Room Settings:** LiveKit SFU audio (`canPublish` granted dynamically ONLY to seated non-muted users!), echo/noise handling, local mute-others & volume, room chat (rules banner, system events, `@mentions`, emoji, PII/link/profanity filter), owner settings (title, topic, 6 original atmospheric room backgrounds w/ system notice, `PUBLIC | PASSCODE` privacy, seat count), moderator role, clean room teardown.
- **Free Coin Economy, Gifts, Popularity, Levels & Partner Bonds:**
  - 200 one-time welcome coins, 7-day streak daily claim, active-presence room-time rewards, daily participation caps, daily/weekly/one-time missions screen, configurable `VoiceEconomyConfig`.
  - 14 original gifts (seat-targeted & full-room 60fps canvas animations, single seat or `ALL_SEATED`, combos `x2+`), append-only atomic idempotent ledger, Transaction History & Gift History (sent & received).
  - 16-tier Popularity Level Ladder with emoji badges everywhere, level-up celebrations, rich Voice Profile Card.
  - **Partner / Bestie Bond System:** Propose/accept Partner or Bestie directly in rooms (no DMs), Partner Seat access, glowing seated bond arc, duo room-entry banner, Bond Affinity XP & Tiers (`1–5`), mutual unbind anytime.
- **Moderation & Safety:** Owner/mod mute, remove from seat, kick, ban, clear chat, lock seats, slow chat; user Report & Block; admin platform suspension tied to main GenX account.
- **EN + HI i18n** for all new strings; full WCAG AA contrast & keyboard navigation.

### P1 — Included Polish
- Room Passcode privacy (`4-digit` PIN) for private friend lounges without needing DMs.
- Voice-world Follow (follow Voice Hosts inside Voice Rooms independently of main GenX follows — powers the `Following` lobby tab).
- Audio ambience toggle in room & portal (mutable soft harmonic pad).

### P2 — Future Proposals (Not Built Now; Explained)
- **Themed Quiz / Trivia Stage Room** (only if communities ask; strictly non-gambling, zero entry fees).
- **Verified Adult Badge** via third-party privacy-preserving age estimation (see Section 5).
- **Voice Host Seasonal Events** (themed free badges & room frames).

---

## 3. Coin Economy Model (100% Free, Configurable, Anti-Farm)

All amounts, caps, and cooldowns live in `DEFAULT_VOICE_ECONOMY_CONFIG` (`packages/shared-types/src/voice-economy-config.ts`) and can be overridden at runtime via `VOICE_ECONOMY_CONFIG_JSON` without code changes.

### Sources (Inflow)
| Source | Reward | Cap / Rule | Abuse Protection |
|---|---:|---|---|
| **Welcome Bonus** | `200` coins | Once per GenX account | `UNIQUE(userId, idempotencyKey)` (`welcome:${userId}`); requires `NORMAL` 18+ account; blocks `ANONYMOUS`; optional `VOICE_MIN_ACCOUNT_AGE_MS` & verified-email gate documented for prod anti-alt-farming. |
| **Daily Streak Claim** | `20 / 25 / 30 / 40 / 50 / 65 / 100` (Days 1–7) | 1 claim per UTC day | Atomic `VoiceRewardClaim` unique on `(voiceProfileId, rewardKey, periodKey)`. Missing 1 day gently decrements streak by 1 (min 1) instead of hard reset to 0. |
| **Active Time in Rooms** | `5` coins / 5 active min | `40` coins / UTC day (8 steps) | Requires active room membership + client `visibilityState === 'visible'` + `POST /heartbeat` within 45s window; idle/hidden tabs accumulate `0` seconds. |
| **Join a Room** | `10` coins | 1 / UTC day | Requires staying in a room ≥ 30s (prevents join/leave loops). |
| **Take a Seat** | `15` coins | 1 / UTC day | Awarded once per UTC day upon actually taking an open seat. |
| **Chat Participation** | `5` coins | 1 / UTC day | Awarded once per UTC day after a valid non-filtered chat message. |
| **Host Active Room** | `30` coins | 1 / UTC day | Requires **≥ 2 distinct other `userId`s** active in host's room for ≥ 60s (blocks empty-room & single-alt self-hosting). |
| **Daily Missions** | `10 / 15 / 20` coins | 3 daily tasks (`45` max/day) | Server tracks real progress counters; explicit Claim with idempotency key. |
| **Weekly Missions** | `50 / 60 / 75` coins | 3 weekly tasks (`185` max/week) | Server-tracked distinct rooms/gifts/popularity; idempotent Claim. |
| **One-Time Milestones** | `25–50` coins each | 5 achievements (`190` total) | First room, first gift, first host, first level-up, first partner bond. |

**Steady-State Balance:** An active casual user earns ~**85–145 coins/day** (~750–1,100/week), enough to send starter/sweet gifts every session and save ~3–7 days for a Luxury (`120–300`) or Mythic (`500–1,000`) spectacle gift — keeping coins genuinely rewarding without scarcity frustration.

### Sinks (14 Original Gifts — `1 coin = 10 Popularity`)
| Tier | Gift ID | Name | Emoji | Cost | Popularity | Animation |
|---|---|---|---:|---:|---:|---|
| Starter | `spark_rose` | Velvet Rose | 🌹 | 5 | +50 | Seat float |
| Starter | `glow_coffee` | Midnight Chai | ☕ | 10 | +100 | Seat float |
| Starter | `star_spark` | Shooting Star | 🌠 | 15 | +150 | Seat float |
| Starter | `heart_lollipop` | Sweet Pulse | 🍭 | 20 | +200 | Seat float |
| Sweet | `aurora_butterfly` | Aurora Butterfly | 🦋 | 35 | +350 | Seat aura burst |
| Sweet | `velvet_kiss` | Crimson Kiss | 💋 | 50 | +500 | Seat aura burst |
| Sweet | `moon_lantern` | Sky Lantern | 🏮 | 65 | +650 | Seat aura burst |
| Sweet | `crystal_bouquet` | Prism Bouquet | 💐 | 80 | +800 | Seat aura burst |
| Luxury | `golden_mic` | Golden Mic | 🎙️ | 120 | +1,200 | Full-room canvas |
| Luxury | `couple_rings` | Twin Rings | 💍 | 180 | +1,800 | Full-room canvas (+25 Bond XP) |
| Luxury | `firework_crown` | Royal Crown | 👑 | 250 | +2,500 | Full-room canvas |
| Luxury | `aurora_coupe` | Starlight Coupe | 🏎️ | 300 | +3,000 | Full-room canvas |
| Mythic | `aether_phoenix` | Aether Phoenix | 🦅 | 500 | +5,000 | Grand spectacle |
| Mythic | `starlight_citadel` | Starlight Citadel | 🏰 | 1,000 | +10,000 | Grand spectacle |

**Disconnect Mid-Gift Safety:** Every gift mutation requires a client UUID `idempotencyKey`. The server executes `debit sender → credit receiver popularity → insert VoiceCoinLedger rows → insert VoiceGiftTransaction` inside one atomic DB transaction (`WHERE coinBalance >= totalCost`). If the client drops mid-request and retries with the same `idempotencyKey`, the exact prior receipt is returned with zero double-debit. If the request never reached commit, zero coins are deducted.

### 16-Tier Popularity Level Ladder
1. ✨ **Spark** (`0`) · 2. 🥉 **Bronze** (`100`) · 3. 🥈 **Silver** (`350`) · 4. 🥇 **Gold** (`800`) · 5. 💠 **Platinum** (`1,600`) · 6. 🔹 **Sapphire** (`3,000`) · 7. ♦️ **Ruby** (`5,000`) · 8. 💚 **Emerald** (`8,000`) · 9. 💎 **Diamond I** (`12,000`) · 10. 💎✨ **Diamond II** (`18,000`) · 11. 💎🔥 **Diamond III** (`26,000`) · 12. ♠️ **Ace** (`38,000`) · 13. 🏆 **Master** (`55,000`) · 14. 👑 **Crown** (`80,000`) · 15. 🌟 **Celestial** (`120,000`) · 16. ⚜️ **Mythic** (`180,000`)

---

## 4. Partner / Duo Bond & Circle Inclusivity Decisions

- **Partner & Bestie Bonds:** Users can propose a `PARTNER` (max 1 active) or `BESTIE` (max 3 active) bond directly from a Voice Profile Card inside a room (zero DMs required). Accepted bonds display a dual-avatar badge on cards, unlock the **Host Partner Seat (`seatIndex: 100`)**, draw a glowing **Bond Halo** when both sit in the same room, trigger a duo entrance announcement, and level from **Bond Tier 1 (Spark)** to **Tier 5 (Eternal)** via shared room time and mutual gifts (`Twin Rings` gives +25 bonus Bond XP). Either person can unbind anytime.
- **Circle Room Design (`10` circular guest seats + Crown Host Seat `0` + optional Partner Seat `100`):**
  - Seats `1–5` (left arc): server-enforced `MALE` only. Seats `6–10` (right arc): server-enforced `FEMALE` only.
  - Host sits at the **12 o'clock Crown (`0`)** regardless of gender so any adult can host a Circle room, with an optional adjacent **Partner Seat (`100`)** for their bonded partner.
  - Profiles with `NON_BINARY` or `PREFER_NOT_TO_SAY` gender are never shut out: they see a clear, respectful explanation on Circle seats, can host on the Crown seat, sit in a bonded Partner seat, listen/chat/gift/earn full rewards in Circle rooms, and take any seat in Open Seats rooms.

---

## 5. Safety, Age-Gate Honesty & Moderation Without Voice Recording

- **Server-Enforced 18+ Gate:** Every `/v1/voice/*` endpoint and `voice:*` socket join validates: (1) feature flag enabled, (2) `NORMAL` account (blocks `ANONYMOUS`), (3) JWT `!isTeen` + account DOB check from `auth-service` (cannot contradict main DOB), (4) persisted `VoiceAgeDenial` lockout if user ever submits `< 18`, and (5) voice profile not suspended.
- **Honest Limits of Self-Declared Age:** Self-declared age cannot stop a minor who creates a brand-new account with a fake DOB. Stronger enforcement options (requiring product/legal approval before enabling) include:
  1. Privacy-preserving facial age estimation (e.g., Yoti) on first Voice Profile selfie — no ID stored, ~$0.05–$0.15/check.
  2. Government ID verification (Persona / Stripe Identity) for hosts or disputed accounts — ~$1.00–$1.50/check.
  3. OS-level age-signal APIs (Apple Declared Age Range / Google Play Age Signals) on native wrappers.
- **Moderation Without Voice Recording (Default Privacy Policy):**
  - GenX does **NOT** record voice audio by default.
  - **How reports work without recordings:** Reports capture structured evidence automatically — room metadata, recent sanitized room chat window (last 30 messages), active seated speaker roster, seat mute/kick log, gift log, and reporter's category/details — routed to `trust-admin-service` (`SafetyReport`) with internal `userId` linkage so repeat offenders across rooms are identified and platform-suspended (`POST /v1/voice/admin/profiles/:id/suspend`).
  - **Trade-off:** Pure verbal harassment with no corroborating chat or multiple independent reporters is harder to adjudicate retroactively than recorded audio.
  - **Options Requiring Legal / Privacy Sign-Off (NOT Implemented):**
    - *Ephemeral rolling 60-second client/SFU ring-buffer clip* uploaded ONLY when a user taps Report (requires explicit two-party/all-party wiretap consent banner per jurisdiction — e.g., California/EU/India DPDP compliance).
    - *Real-time on-the-fly ASR toxicity scoring* via LiveKit Egress + streaming STT (adds ~$0.006/min per active speaker and requires privacy notice).

---

## 6. Technology & 100,000 Concurrent User Scale Plan

- **Dedicated `services/voice-service` (`@genx/voice-service`, port `3014`, prefix `/v1/voice`)**: Registered in `scripts/start-secondary.ts` and `api-gateway` with dedicated Prisma schema (`VOICE_DATABASE_URL`) — zero in-process domain state in production (Postgres + Redis).
- **Audio Engine (LiveKit SFU — Audio-Only Optimized):**
  - Reuses GenX's existing `livekit-client` + HS256 JWT grant pattern (`WatchLiveKitTokenService`), upgraded for Voice Rooms: **only seated non-muted users receive `canPublish: true`** (listeners connect subscribe-only `canPublish: false`, cutting uplink bandwidth & preventing unauthorized audio injection!).
  - Opus DTX (Discontinuous Transmission) + RED (Redundant Audio Data) + WebRTC AEC/NS/AGC + automatic TURN/TLS (`443`) fallback on restrictive corporate/campus networks.
  - **100k CCU Cost & Limit Reality:** LiveKit Cloud self-serve plans cap at ~5,000 CCU (`Scale` ~$500/mo + ~$0.0004/participant-min). At **100,000 CCU** (e.g., 100k concurrent listeners/speakers × 1 hour = 6M participant-mins ≈ **$2,400/hour** at list overage, or negotiated Enterprise rates), **self-hosted LiveKit SFU clusters** on bare-metal/cloud VMs with Redis multi-node routing drop audio-only bandwidth cost by **80–90%** (~16–32 kbps Opus with DTX per active speaker; a 16-vCPU node handles ~3,000–5,000 audio listeners → ~25–35 regional nodes ≈ **$3,500–$6,000/month** fixed + egress at 100k peak CCU). Our token service is 100% compatible with both LiveKit Cloud and self-hosted LiveKit OSS via `LIVEKIT_URL` env swap.
- **Realtime Signaling & Lobby Scaling:**
  - Socket.io + Redis Pub/Sub adapter (`messaging-service`) with lightweight `voice:lobby` invalidation pulses (debounced 250ms on clients) rather than full-list broadcasts.
  - Keyset cursor pagination on Postgres composite indexes (`(status, popularityScore DESC, createdAt DESC, id DESC)` and `(status, roomType, createdAt DESC, id DESC)`) — zero `OFFSET` scans even across 10,000+ live rooms.
  - Object Storage (Cloudflare R2) for cropped avatars (`voice-avatars/{profileId}/...`) with Sharp EXIF-stripping + pluggable moderation hook — zero local disk writes.
- **Edge Cases Covered:** Simultaneous seat grabs (transactional unique seat lock), disconnect grace period (`25s` before auto-vacate + reconnect restoration), host leave (clean host transfer to longest-seated moderator/speaker or clean room teardown), concurrent double-gifts (atomic conditional balance debit + idempotency key), banned user re-entry block, under-18 direct API/socket bypass attempts, idle-tab coin farming, and join/leave coin loops.
