# Current state

- Session update: Rebuilt end-to-end Search across `search-service`, `api-gateway`, `@genx/shared-types`, `@genx/i18n`, and `@genx/web` (`/search` + sidebar `<SidebarSearch />`). Replaced empty `SearchDocument`-only queries with multi-schema PostgreSQL queries (`auth."User"`, `users."Profile"/"Relationship"/"Block"`, `content."Post"/"PostTag"/"PostMedia"/"MediaAsset"`, and `public.pg_trgm`) supporting prefix-first ranking, case-insensitive `@` / `#` prefix stripping, `all|users|hashtags|posts` tabs, cursor pagination, `pg_trgm` `similarity()` / `word_similarity()` typo fallback (`0.35`), strict private-field filtering, guest restrictions (`Complete your account to search people`, author-stripped public posts/hashtags), 30 req/min rate limiting, URL-synced `?q=`/`?type=`, 300ms debounce + `AbortController`, keyboard-navigable sidebar autocomplete (top 5 users + 3 hashtags), loading/empty/error+Retry states, and EN/HI translations. Applied `services/search-service/prisma/migrations/20261128120000_search_trgm_indexes/migration.sql` (`pg_trgm` v1.6 + GIN/B-Tree indexes) directly to Neon Postgres.

- Current phase: Live Multi-Schema & Trigram Search (`v1.1.3`)
- NEXT STEP: Commit, push to GitHub, and verify live Render (`genx-api-gateway`) & Vercel (`gen-x-full-stack`) deployment; run `migration.sql` on any fresh Postgres environment before starting services.
- Last green commit: `main` (`24436c5`)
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
