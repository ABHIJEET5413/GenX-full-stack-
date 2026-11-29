# Current state

- Session update: Completed **Phase 3.7 (Notifications & Follow Requests)** on branch `feat/ig-parity-rebuild` (`New`/time-grouped list, category filter chips, story mention/reply/reaction formatting & deep links, Settings `Sheet` with `Pause all`, per-type switches, Story alerts & Browser Web Push opt-in, Follow Requests polish, `Switch` `aria-label` a11y fix, unified `EmptyState` & `Skeleton`, 12/12 web Vitest files, 3/3 Playwright `notifications.spec.ts`).
- Current phase: Phase 3.7 Complete -> Beginning Phase 4 (Cross-Cutting Polish & Final Verification)
- NEXT STEP: Run full workspace verification (`guards`, all package/service/web tests, `tsc`, `next build`) and full 8-suite Playwright E2E regression run across desktop, tablet & mobile viewports, then finalize docs.
- Last green commit: `feat/ig-parity-rebuild` (`f6eaecf`, Phase 3.7 ready to commit)
- In-flight branch: `feat/ig-parity-rebuild`
- Completed (Deployment & Live Verification):
  - Vercel web frontend deployed at `https://gen-x-full-stack.vercel.app`; Neon PostgreSQL schemas migrated (`prisma migrate deploy` incl. `20261129021500_comments_counters_soft_delete` in `content`).
  - Live Playwright + Socket.io E2E verification passed all 5 suites (`http500s: 0`, Neon Postgres + Cloudflare R2 + built Next.js + Socket.io) covering 6 viewports (`1920..390px`), zoom levels (`90..125%`), 4 themes, EN/हि, depth-1 replies, live multi-user comments/likes/deletes, notifications deep-link, Share modal, DM `POST_SHARE` + unavailable fallback, private post gating, `429` rate limits, and block exclusion.
  - `services/content-service/src/index.ts` & `services/messaging-service/src/index.ts`: configured Prisma interactive `transactionOptions` (`maxWait: 10_000`, `timeout: 15_000`) for remote Postgres stability.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally; Chrome DevTools MCP could not attach to `DevToolsActivePort` during visual E2E (`@genx/web` lint, 20 Vitest tests, Next.js build, guards, and API feed E2E passed locally); Render & Vercel redeploy pending push.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`, `ENABLE_MARKETPLACE_LITE`, `ENABLE_CREATOR_MONETIZATION`, `ENABLE_EXPERIMENT_RERANK`.
