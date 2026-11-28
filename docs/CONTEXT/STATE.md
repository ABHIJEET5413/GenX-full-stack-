# Current state

- Session update: Rebuilt `/explore` end-to-end across `@genx/content-service`, `@genx/auth-service`, `@genx/api-gateway`, `@genx/shared-types`, `@genx/config`, `@genx/i18n`, and `@genx/web`. Fixed the infinite spinner on `/explore` by removing `RedisBloomSeenFilter` (`POST /v1/explore/seen` removed) and client `loading`-state traps; added `ExploreTrendingService` with SQL gravity-decay scoring `(likes*1 + comments*3 + saves*3)/(hours+2)^1.5`, 5-min TTL caching per `(type, window)`, keyset cursor pagination (`limit=18`), self/block/private/`REEL`/future-scheduled exclusion, `type=all|photos|videos` + `window=day|week`, and anonymous `authorId` stripping. Added opt-in People Near You & location privacy controls (`GET/POST/DELETE /v1/me/location`, `POST /v1/me/location/visibility`, `GET /v1/explore/nearby`, plus `/me/location*` & `/explore/nearby` aliases) with 2-decimal coordinate rounding (~1.1 km), Haversine + bounding-box SQL within 25 km (`Within 5 km` / `Within 25 km`), 30-day freshness, strict 18+ viewer & candidate isolation, guest `403`, 6/hr & 30/min rate limits, and `/privacy` controls. Applied migrations (`20261128140000_user_location_nearby`, `20261128140000_explore_trending_indexes`) to Neon Postgres.

- Current phase: Viral Explore & Opt-In Nearby Discovery (`v1.1.4`)
- NEXT STEP: Review, commit, and push updates to GitHub when requested; run `20261128140000_user_location_nearby` and `20261128140000_explore_trending_indexes` on any separate Postgres instance before boot.
- Last green commit: `main` (`7bcd2e5`)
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
