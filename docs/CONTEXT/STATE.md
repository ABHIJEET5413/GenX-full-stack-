# Current state

- Session update: Rebuilt the Direct Messaging experience (`/messages`, `/messages/[conversationId]`, `/messages/requests`) into an Instagram-DM-like two-pane inbox and thread UI across `@genx/shared-types`, `@genx/auth-service`, `@genx/user-service`, `@genx/content-service`, `@genx/messaging-service`, `@genx/api-gateway`, `@genx/i18n`, and `@genx/web`. Added non-follower Message Requests routing (1 text message cap before Accept, silent inspect without `Seen`, 30-day decline cooldown, Accept -> active + `SYSTEM` event), live Socket.io updates (`message:new`, `message:unsent`, `message:reaction`, `conversation:read`, `conversation:accepted`, `typing:start/stop`, `presence:update`) proxied over Gateway `/socket.io` HTTP+WebSocket upgrade, presigned DM uploads (`POST /v1/media/dm-uploads`, `POST /v1/messages/upload`) + voice recorder/media grids/GIPHY proxy (`/v1/gifs/search`), inline WebRTC audio/video calls (`DmCallModal` + block checks on `POST /v1/calls`), two-way blocking & unblocking + safety reporting (`/privacy` `"Show activity status"` + `"Blocked users"`), and strict `ANONYMOUS` guest blocking. Applied Neon Postgres migrations (`20261128150000_user_activity_status`, `20261128150000_dm_inbox_requests_media`, `20261128160000_fix_sync_message_payload_schema`) while preserving all 5 pre-existing conversations.

- Current phase: Instagram-Style Direct Messages (`v1.1.5`)
- NEXT STEP: Review, optionally configure `GIPHY_API_KEY` on gateway for live GIF search, and commit/push changes when ready.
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
