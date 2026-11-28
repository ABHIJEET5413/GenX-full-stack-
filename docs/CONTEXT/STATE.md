# Current state

- Session update: Fixed call teardown race conditions and redesigned DM audio/video calling across `@genx/shared-types`, `@genx/call-service`, `@genx/messaging-service`, `@genx/api-gateway`, `@genx/i18n`, and `@genx/web`. Added server-side call state machine (`RINGING -> ACTIVE -> ENDED`, `endReason` tracking, `45s` ring timeout, `10s` disconnect grace, `30s` heartbeat reaper, `/heartbeat`, `/beacon-end`, and gateway `/internal/calls/sync`), idempotent WebRTC cleanup (`cleanupAll()`, `remoteTrack.onended`, `10s` ICE disconnect timeout, `beforeunload`/`sendBeacon`), redesigned responsive video/audio `CallWindow` + draggable PiP + auto-hide controls + `CallMiniDock` + non-blocking `CallIncomingBanner` + synthesized Web Audio/chime tones, persistent `CALL` notifications + unread badge, DM timeline call-record pills with `"Call back"`, and `TURN_URL`/`TURN_USERNAME`/`TURN_CREDENTIAL` configuration support. Fixed short-circuited optional-chaining socket callbacks in `call-realtime.ts` and conditional `<video>` `srcObject` attachment in `call-window.tsx`/`call-mini-dock.tsx`. Verified end-to-end in headless Chrome across video, audio, cancel, decline, tab-close, notifications, all 4 themes (`dark`/`neon`/`cyberpunk`/`light`), `EN / हि` i18n, and `1920px`–`390px` viewports.

- Current phase: DM Calling Reliability & Redesign (`v1.1.6`)
- NEXT STEP: Optionally configure `TURN_URL`, `TURN_USERNAME`, and `TURN_CREDENTIAL` in production `.env` for cross-NAT WebRTC traversal, and commit/push changes when ready.
- Last green commit: `main` (`d1bb131`)
- In-flight branch: `main`
- Completed (Deployment Setup):
  - Vercel web frontend deployed at `https://gen-x-full-stack.vercel.app`.
  - Neon PostgreSQL schemas migrated (`prisma migrate deploy` across all 13 services).
  - `scripts/start-backend.ts` & `scripts/start-secondary.ts`: in-process service runners keeping primary (gateway + 7 services) and secondary (HTTP router + 6 services) around `155MB` RSS each.
  - `apps/api-gateway/src/index.ts`: extended upstream timeout (`60_000ms`) for remote Render secondary endpoints to survive free-tier cold starts.
  - `services/{auth,user,content,messaging}-service/prisma/schema.prisma`: restored `output = "../src/generated/prisma"` so Linux `prisma generate` writes engines into `./generated/prisma`.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally; Render & Vercel redeploy pending push of simplified auth build.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`, `ENABLE_MARKETPLACE_LITE`, `ENABLE_CREATOR_MONETIZATION`, `ENABLE_EXPERIMENT_RERANK`.
