# Current state

- Session update: Phase 07 (Calls, TURN credentials, 1:1 P2P signaling, LiveKit SFU group calls, Live Streaming + egress replay, Synchronized Watch Parties, Floating PiP Web UI) completed and verified locally via TypeScript, Vitest unit suites, Next.js build, and architectural guards. Ready for Phase 08 (server-authoritative games & Explore blind-date matchmaking).

- Current phase: Wave 3 — Phase 08 (server-authoritative games and matchmaking)
- NEXT STEP: Execute Phase 08 in short slices: Slice 8A (`services/game-service` port 3009: Redis-backed server-authoritative state, replay-safe moves, 6 game engines + property-based fast-check tests, ELO/leaderboards/spectators/rematch) -> Slice 8B (`services/matchmaking-service` port 3010: Explore blind-date queue, compatibility policy & reveal flow) -> Slice 8C (Gateway + `/play` & `/matchmaking` Web UI).
- Last green commit: `87e5d20` on `main` (Phase 06); pending Phase 07 merge onto `main`.
- In-flight branch: `phase-07-realtime-media`
- Completed (Wave 3 / Phase 07):
  - `services/call-service` (port 3006): Time-limited HMAC-SHA1 TURN REST ICE config (`TurnCredentialService`, guaranteed TURN in ICE config), 1:1 P2P call signaling & lifecycle, LiveKit group SFU & screen share tokens, cursor call history.
  - `services/live-service` (port 3007): Live streams, host/viewer LiveKit broadcast tokens, live chat, egress replay URLs.
  - `services/watch-service` (port 3008): Synchronized YouTube & owned HLS/MP4 watch parties with server-authoritative clock sync (`effectivePositionMs`), optimistic concurrency `version` conflict checks (`409`), and party chat.
  - `apps/api-gateway` & `apps/web`: All Phase 07 routes (`src/routes/media-realtime.ts`), global `CallPipProvider` floating PiP widget, `/calls`, `/live`, `/watch`.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally, so live Postgres/coturn/LiveKit runtime checks remain `UNVERIFIED-ENV`.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`.
