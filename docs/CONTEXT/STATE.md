# Current state

- Session update: Slimmed codebase and cleared dead code/junk on branch `refactor/slim-codebase` (UI completely untouched):
  1. **Build Junk & Binary Bloat**: Removed untracked Prisma `.tmp4756`, empty `.dist/`, tracked binary docs (`GenX — Master Build Prompt for Codex.pdf`, `GenX_Complete_Deployment_and_Architecture_Guide.docx`), and unused root configs (`turbo.json`, `lighthouserc.json`); hardened `.gitignore`.
  2. **Dead Packages & Unused Deps**: Removed 4 zero-reference workspace packages (`@genx/eslint-config`, `@genx/feature-flags`, `@genx/testing`, `@genx/tsconfig` — 29 -> 25 workspace projects) and pruned unused `@genx/*` dependencies from 6 service manifests.
  3. **Orphaned Web Files (Zero UI Change)**: Removed 7 unimported dead files (`home-experience.tsx/.module.css`, `media-carousel.tsx`, `message-item.tsx`, `messages.module.css`, `thread.module.css`, `post-detail.module.css`).
  4. **Backend Deduplication**: Consolidated 3 duplicated `InMemoryRateLimiter` files + inline `SlidingRateLimiter`/`InMemoryCommentLimiter` into `@genx/resilience` ([rate-limit.ts](../../packages/resilience/src/rate-limit.ts)) and deduplicated `DUMMY_ARGON2_HASH` in `auth-service`.
  5. **Phantom Infra & Redundant Docs**: Removed unapplied `infra/{argocd,helm,terraform}`, unused `grafana-genx-slo.json`, obsolete scripts (`verify-on-host.ps1`, `chaos-drill.sh`), superseded docs (`MASTER_SPEC.md`, `MIGRATION_NOTES_USER.md`, `PROMPTS/`, `PLAN-*.md`), and duplicate `ENABLE_LINK_PREVIEWS` in `.env.example`.
- Current phase: Codebase Cleanup & Consolidation (`refactor/slim-codebase`)
- NEXT STEP: Review `refactor/slim-codebase` diff and merge/rebase into `main` when ready; optionally prune the 11 merged local `phase-06..16` branches.
- Last green commit: `main` (`e42c157`)
- In-flight branch: `refactor/slim-codebase`
- Completed (Deployment & Live Verification):
  - Vercel web frontend deployed at `https://gen-x-full-stack.vercel.app`; Neon PostgreSQL schemas migrated (`prisma migrate deploy` incl. `20261129021500_comments_counters_soft_delete` in `content`).
  - Live Playwright + Socket.io E2E verification passed all 5 suites (`http500s: 0`, Neon Postgres + Cloudflare R2 + built Next.js + Socket.io) covering 6 viewports (`1920..390px`), zoom levels (`90..125%`), 4 themes, EN/हि, depth-1 replies, live multi-user comments/likes/deletes, notifications deep-link, Share modal, DM `POST_SHARE` + unavailable fallback, private post gating, `429` rate limits, and block exclusion.
  - `services/content-service/src/index.ts` & `services/messaging-service/src/index.ts`: configured Prisma interactive `transactionOptions` (`maxWait: 10_000`, `timeout: 15_000`) for remote Postgres stability.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally; Chrome DevTools MCP could not attach to `DevToolsActivePort` during visual E2E (`@genx/web` lint, 20 Vitest tests, Next.js build, guards, and API feed E2E passed locally); Render & Vercel redeploy pending push.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`, `ENABLE_MARKETPLACE_LITE`, `ENABLE_CREATOR_MONETIZATION`, `ENABLE_EXPERIMENT_RERANK`.
