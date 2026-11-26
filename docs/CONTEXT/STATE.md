# Current state

- Session update: Split GenX backend across 2 Render free-tier web services (`genx-api-gateway` primary + `genx-services-extra` secondary) with in-process multi-service booting (`~155MB` RSS per instance) to eliminate 512MB OOM while keeping all 13 services active.

- Current phase: Production Deployment (`v1.0.0`)
- NEXT STEP: Sync updated `render.yaml` Blueprint on Render (fill remaining secrets on `genx-api-gateway` & `genx-services-extra`), then update Vercel `NEXT_PUBLIC_GATEWAY_URL` and OAuth callback URLs.
- Last green commit: `5a33a1e` + pending 2-instance split commit on `main`
- In-flight branch: `main`
- Completed (Deployment Setup):
  - Vercel web frontend deployed at `https://gen-x-full-stack.vercel.app`.
  - Neon PostgreSQL schemas migrated (`prisma migrate deploy` across all 13 services).
  - `scripts/start-backend.ts` & `scripts/start-secondary.ts`: in-process service runners keeping primary (gateway + 7 services) and secondary (HTTP router + 6 services) around `155MB` RSS each.
  - `apps/api-gateway/src/index.ts`: extended upstream timeout (`60_000ms`) for remote Render secondary endpoints to survive free-tier cold starts.
  - `services/{auth,user,content,messaging}-service/prisma/schema.prisma`: restored `output = "../src/generated/prisma"` so Linux `prisma generate` writes engines into `./generated/prisma`.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally; Render Blueprint sync + live Neon/Redis/OAuth smoke verification pending user secret entry on Render.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`, `ENABLE_MARKETPLACE_LITE`, `ENABLE_CREATOR_MONETIZATION`, `ENABLE_EXPERIMENT_RERANK`.
