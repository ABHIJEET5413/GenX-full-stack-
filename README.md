<div align="center">

# GenX

**A full-stack, observable, privacy-aware social platform combining visual feeds, reels, stories, real-time messaging, WebRTC/LiveKit calls, synchronized watch parties, multiplayer games, and 3D Voice Rooms.**

[![Live Demo](https://img.shields.io/badge/Live_App-gen--x--full--stack.vercel.app-a3e635?style=for-the-badge&logo=vercel&logoColor=111111)](https://gen-x-full-stack.vercel.app)
[![License: All Rights Reserved](https://img.shields.io/badge/License-All_Rights_Reserved-e11d48?style=for-the-badge)](./LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/ABHIJEET5413/GenX-full-stack-/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/ABHIJEET5413/GenX-full-stack-/actions/workflows/ci.yml)

![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?logo=typescript&logoColor=white)
![Fastify](https://img.shields.io/badge/Fastify-Microservices-000000?logo=fastify&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL2_3D-049ef4?logo=threedotjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2d3748?logo=prisma&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?logo=socketdotio&logoColor=white)
![LiveKit](https://img.shields.io/badge/LiveKit-WebRTC_SFU-5a45ff)

</div>

---

## About GenX

**GenX** is a modern social platform engineered as a production-grade pnpm monorepo with a Next.js 15 App Router web client, a Fastify BFF API Gateway, and 14 domain-owned microservices backed by PostgreSQL (Prisma), Redis, Socket.IO, S3-compatible presigned object storage, and LiveKit WebRTC.

Instead of treating social networking as isolated pages, GenX unifies core visual social workflows with live shared spaces — including **3D multiplayer Voice Rooms ("Solaris Penthouse") with an interactive 3D Truth & Dare table**, **server-authoritative Watch Together rooms**, and a **multiplayer Play arcade**.

---

## Core Features

### 1. Visual Social Core (`/`, `/explore`, `/reels`, `/stories/[id]`, `/u/[username]`)
- **Feed & Publishing:** Photo/video posts via presigned object storage uploads, carousels, captions, hashtags, `@mentions`, locations, likes, saves, collections, comments, archiving, pinning, and scheduled publishing.
- **Reels & Stories:** Full-screen vertical Reels player with windowed playback, plus ephemeral Stories with polls, Q&A stickers, reactions, highlights, close-friends audience lists, and scheduled expiry purge.
- **Discovery & Search:** Explore mosaic grid, trending hashtags & locations, suggested people, and full-text autocomplete search (Meilisearch with PostgreSQL fallback).
- **Theme System:** Editorial dark design language with electric lime accents and multi-theme support (`Dark`, `Neon`, `Cyberpunk`, `Light`, `System`).

### 2. 3D Multiplayer Voice Rooms — "Solaris Penthouse" (`/voice`, PC 18+)
- **Photorealistic WebGL2 Penthouse (`Three.js`):** Twilight sky-penthouse hall with a 3-tier champagne-brass & crystal chandelier, coffered walnut ceiling, architectural sconces, floating golden dust motes, panoramic waterfront skyline, dual shadow maps, `AgXToneMapping`, `HalfFloatType` MSAA post-processing, cinematic color grading, and `Low / Medium / High / Ultra` graphics presets (with live planar marble floor reflections on `Ultra`).
- **Rigged 3D Human Avatars & 5 Distinct Emotes:** Separate 18+ Voice identity with male/female rigged Microsoft Rocketbox human avatars, live 360° customization studio (skin tone, hair, outfits, shoes, eyewear), smooth third-person PC movement (`WASD` + orbit camera + collision), cinematic double-door room entry, and 5 distinct motion-capture emotes (`Wave`, `Applaud`, `Celebrate`, `Bow`, `Dance`).
- **Multiplayer Truth & Dare 3D Game Mode:** Leader-controlled game mode with live-switchable **One-by-One** or **Leader Only** bottle spin control, room-wide Accept/Decline invites, dynamic circular marble table morphing into exact `N` symmetric armchairs (`2–8` players), horizontal 3D emerald-glass spinning bottle with physics easing & audio foley, strict seated lock (`Leave Game` converts cleanly to standing spectator), PII-filtered room/spectator prompts, and post-spin re-invites.
- **Voice, Chat, Gifts & Economy:** LiveKit spatial-ready voice audio, 3D projected speech bubbles with contact/link PII redaction, 14 sculpted 3D gifts across 4 tiers (`Starter`, `Sweet`, `Luxury`, `Mythic` whole-hall spectacles), free coin ledger, daily missions & streaks, popularity levels, partner/bestie bonds, and temporary halls that auto-close when empty.

### 3. Real-Time Messaging & Calls (`/messages`, `/calls`, `/notifications`)
- **Direct Messaging:** 1:1 and group conversations over Socket.IO (horizontally scaled with Redis adapter), TLS in transit with server-persisted history, message requests, typing/presence indicators, replies, edits, unsends, reactions, pins, starring, forwarding, vanish mode, and offline queuing.
- **Audio & Video Calls:** 1:1 WebRTC signaling with time-limited TURN credentials, LiveKit SFU group calls, Picture-in-Picture call overlay, and call history.
- **Notifications:** Real-time in-app notifications, follow request inbox, user preferences, and optional email/push delivery channels.

### 4. Synchronized Watch Together v2 (`/watch`)
- Server-authoritative synchronized watch parties supporting YouTube and owned HLS/MP4 streams with drift correction, host playback controls, room chat, invites, bans, and optional LiveKit voice/video co-watching.

### 5. Play Arcade & Matchmaking (`/play`, `/matchmaking`)
- **Play Hub:** Server-authoritative multiplayer rooms, invites, weekly standings, ELO ratings, and integrated web games (`Apex Tower 3D`, `Neon Rail Rush`, `Prism Breaker`, `Void Strikers`, plus `Couple Realm`).
- **Blind-Date Matchmaking:** Redis-queued compatibility matching with anonymous chat and mutual identity reveal.

### 6. Communities, Live, Studio & Trust/Privacy (`/communities`, `/events`, `/live`, `/marketplace`, `/studio`, `/privacy`, `/settings`)
- **Communities & Creators:** Role-based communities, moderation queues, events with RSVP, LiveKit live streams, creator insights/link-in-bio, and feature-flagged Marketplace-Lite.
- **Trust, Safety & Privacy Center:** 15-minute JWT access + rotating refresh tokens, passkeys/TOTP/OTP support, teen safety defaults, 18+ Voice Rooms enforcement, user blocking, reporting & appeals, admin audit logs, and GDPR-style data export/deletion sagas.

---

## System Architecture

```mermaid
flowchart LR
  Web["Next.js 15 Web Client\n(React 19 · Three.js · Socket.IO · LiveKit)"]
  GW["Fastify API Gateway (BFF)\n:4000 · Auth · Composition · Rate Limits"]
  SIO["Messaging & Realtime\nSocket.IO + Redis Adapter"]
  Core["Primary Services\nAuth · User · Content · Search · Call · Community"]
  Extra["Secondary Services\nVoice · Watch · Live · Game · Matchmaking · Recs · Trust"]
  DB[("PostgreSQL / Neon\nPer-Service Prisma Schemas")]
  Redis[("Redis / Upstash\nCache · PubSub · Locks")]
  Obj[("S3 / R2 / MinIO\nPresigned Media Storage")]
  LK["LiveKit SFU & TURN\nReal-Time Audio / Video"]

  Web --> GW
  Web <--> SIO
  Web <--> LK
  Web -. Presigned Uploads .-> Obj
  GW --> Core
  GW --> Extra
  GW --> SIO
  Core --> DB
  Extra --> DB
  SIO --> DB
  Core --> Redis
  Extra --> Redis
  SIO --> Redis
```

---

## Monorepo Structure

```text
GENx/
├── apps/
│   ├── web/                    # Next.js 15 App Router frontend (33+ routes, WebGL2 3D engine)
│   └── api-gateway/            # Fastify BFF gateway (port 4000)
├── services/                   # 14 domain-owned Fastify microservices (ports 3001–3014)
├── packages/                   # 9 shared workspace packages
├── tests/                      # E2E (Playwright), contract tests, and chaos test suites
├── infra/                      # Local Docker/infrastructure configs
├── scripts/                    # doctor, architectural guards, primary/secondary service runners
├── tools/                      # Context index generator (`pnpm context:refresh`)
└── docs/                       # Architecture digest, roadmap, phases, and generated indexes
```

### Microservices Catalog

| Service | Package | Port | Responsibility |
| :--- | :--- | :---: | :--- |
| `auth-service` | `@genx/auth-service` | `3001` | Accounts, JWT/refresh sessions, OAuth, passkeys, TOTP, Email OTP |
| `user-service` | `@genx/user-service` | `3002` | Profiles, follows, follow requests, blocks, verification requests |
| `content-service` | `@genx/content-service` | `3003` | Posts, reels, stories, comments, likes, saves, collections, feed fanout |
| `messaging-service` | `@genx/messaging-service` | `3004` | DMs, message requests, reactions, vanish mode, notifications, Socket.IO |
| `search-service` | `@genx/search-service` | `3005` | Autocomplete & full-text discovery (Meilisearch + Postgres fallback) |
| `call-service` | `@genx/call-service` | `3006` | 1:1 WebRTC signaling, TURN credentials, LiveKit group call grants |
| `live-service` | `@genx/live-service` | `3007` | Live streaming rooms, LiveKit broadcast tokens, live chat |
| `watch-service` | `@genx/watch-service` | `3008` | Synchronized YouTube & HLS/MP4 watch parties, chat, invites |
| `game-service` | `@genx/game-service` | `3009` | Multiplayer games, rooms, invites, ELO ratings, weekly standings |
| `matchmaking-service` | `@genx/matchmaking-service` | `3010` | Blind-date queue, compatibility scoring, anonymous chat & reveal |
| `community-service` | `@genx/community-service` | `3011` | Communities, moderation queues, events/RSVP, marketplace-lite |
| `recommendation-service` | `@genx/recommendation-service` | `3012` | Explainable feed/explore ranking, experiments, creator insights |
| `trust-admin-service` | `@genx/trust-admin-service` | `3013` | Safety reports, appeals, privacy center, data export/delete sagas |
| `voice-service` | `@genx/voice-service` | `3014` | 18+ 3D Voice Rooms, Truth & Dare state engine, coin ledger, gifts, bonds |

### Shared Packages (`packages/`)

`@genx/config` · `@genx/cursor` · `@genx/errors` · `@genx/event-contracts` · `@genx/i18n` · `@genx/logger` · `@genx/resilience` · `@genx/shared-types` · `@genx/ui-kit`

---

## Engineering Guardrails

GenX enforces architectural discipline automatically in CI (`pnpm guards` and `.github/workflows/ci.yml`):

- **Strict TypeScript:** Zero explicit `any` across `apps/` and `services/`.
- **Keyset Pagination Only:** No `offset` / `skip` pagination in repository queries.
- **Schema Safety:** Prisma versioned migrations only (`prisma db push` is forbidden by guard check).
- **Idempotency & Outbox:** Mutating endpoints require idempotency keys; async side effects use transactional outbox records.
- **Direct Object Storage:** Zero local disk upload writes; media uses presigned object-storage URLs.
- **Observability & Probes:** Every microservice exposes `/health/live`, `/health/ready`, structured JSON logs, and graceful shutdown.
- **Security Hygiene:** Gitleaks secret scanning and dependency audit / SBOM checks in CI.

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js** `22.x`
- **pnpm** `9.15.4` (via Corepack: `corepack enable`)
- **Docker** (optional for local PostgreSQL, Redis, MinIO, Mailpit, Meilisearch via `compose.dev.yaml`)

### 1. Install & Check Environment

```bash
git clone https://github.com/ABHIJEET5413/GenX-full-stack-.git
cd GenX-full-stack-
corepack enable
pnpm install
pnpm doctor
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your local or hosted PostgreSQL / Redis / JWT secrets:

```bash
cp .env.example .env
```

Optional local infrastructure (Postgres, Redis, MinIO, Mailpit):

```bash
docker compose -f compose.dev.yaml up -d
```

### 3. Generate Prisma Clients & Run Migrations

```bash
pnpm -r --filter "./services/*" exec prisma generate
# Run prisma migrate deploy for each service database you connect locally
```

### 4. Start the Stack

In separate terminals:

```bash
# Terminal 1 — API Gateway + Primary services
pnpm start:backend

# Terminal 2 — Secondary services (Voice, Watch, Live, Game, Matchmaking, Recs, Trust)
pnpm start:secondary

# Terminal 3 — Next.js 15 Web App (http://localhost:3000)
pnpm dev
```

---

## Verification & Quality Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Run the Next.js web application on `http://localhost:3000` |
| `pnpm verify` | Run workspace lint, typecheck, unit tests, and build |
| `pnpm guards` | Run all 5 static architectural guardrails |
| `pnpm test:contracts` | Run cross-service contract tests |
| `pnpm test:chaos` | Run resilience & chaos test suite |
| `pnpm context:refresh` | Regenerate repository indexes in `docs/CONTEXT/` |
| `pnpm doctor` | Report local runtime and toolchain readiness |

---

## Production Deployment

- **Frontend (`apps/web`):** Deployed on **Vercel** (`https://gen-x-full-stack.vercel.app`) with `/auth/*` and `/v1/*` proxied to the API Gateway.
- **Backend (`render.yaml`):** Deployed on **Render** across two service profiles (`genx-api-gateway` primary + `genx-services-extra` secondary).
- **Data & Realtime:** **Neon PostgreSQL** (isolated per-service schemas), **Upstash Redis**, **LiveKit Cloud**, and **S3-compatible object storage**.

---

## Third-Party Assets & Attribution

3D models, avatars, motion-capture clips, textures, and HDRI maps used in GenX Voice Rooms are open-source and credited in [`apps/web/public/voice-3d/THIRD_PARTY_LICENSES.txt`](./apps/web/public/voice-3d/THIRD_PARTY_LICENSES.txt):

- **Microsoft Rocketbox Avatar Library** — MIT License, Copyright (c) Microsoft Corporation ([github.com/microsoft/Microsoft-Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox))
- **Poly Haven 3D Models, PBR Textures & HDRIs** — CC0 1.0 Universal Public Domain ([polyhaven.com](https://polyhaven.com))

---

## Contributing, Security & License

- **License:** Proprietary — **All Rights Reserved** ([LICENSE](./LICENSE)) — Copyright (c) 2026 Abhijeet Singh Thakur. Unauthorized copying, modification, redistribution, or deployment without prior written permission is prohibited.
- **Contributing:** Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and [AGENTS.md](./AGENTS.md) before opening a pull request.
- **Code of Conduct:** Participation is governed by [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
- **Security:** To report a vulnerability responsibly, see [SECURITY.md](./SECURITY.md).
