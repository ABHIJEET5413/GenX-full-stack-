# Current state

- Session update: Rebuilt GENx authentication and anonymous guest access control end-to-end (Prisma `AccountType` + `EmailOtp` + non-destructive backfill migration applied to Neon, Argon2 + 6-digit OTPs, Google ID token verification & onboarding, Turnstile CAPTCHA + IP/identifier rate limits, `requireNormalUser` + `expiresAt` checks + anonymous public-post author serializer, Socket.io `ANONYMOUS` rejection, 10-minute expired-guest auto-delete scheduler + `CRON_SECRET` endpoint, Next.js proxy rewrites, Gate screen, Guest countdown banner, Complete Account flow, and EN/HI translations).

- Current phase: Rebuilt Auth & Access Control Verification (`v1.1.0`)
- NEXT STEP: Set new environment variables on Render (`TURNSTILE_SECRET_KEY`, `CRON_SECRET`, `AUTH_EMAIL_FROM`, `GOOGLE_CLIENT_ID`/`GOOGLE_OAUTH_CLIENT_ID`) and Vercel (`AUTH_GATEWAY_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `CRON_SECRET`) and redeploy.
- Last green commit: `main` (auth rebuild commits)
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
