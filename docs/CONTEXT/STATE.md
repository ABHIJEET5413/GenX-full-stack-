# Current state

- Session update: Simplified GENx authentication to essentials (removed email OTP/Resend/Mailpit verification, Google Sign-In/OAuth, GitHub OAuth, Passkeys/WebAuthn, and Cloudflare Turnstile across UI, API gateway, and auth-service while preserving non-destructive Prisma schema columns, Argon2id password hashing, HttpOnly cookie sessions, IP/identifier rate limits, anonymous 24h guest mode + countdown + cron cleanup, single-transaction Complete Account upgrade, EN/HI translations, themes, and all anonymous write/Socket.io/feed restrictions).

- Current phase: Simplified Auth & Access Control (`v1.1.1`)
- NEXT STEP: Redeploy Render (`genx-api-gateway`) and Vercel (`gen-x-full-stack`) and remove obsolete OTP/OAuth/Passkey/Turnstile environment variables from Vercel and Render dashboards.
- Last green commit: `main` (simplified auth implementation)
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
