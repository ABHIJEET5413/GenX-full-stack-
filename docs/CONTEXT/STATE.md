# Current state

- Session update: Wave 1 (foundation repair, design system, shared packages, CI/guards, and Phase 02–05 functional gaps) completed and verified locally via unit tests, TypeScript checks, Next.js build, and architectural guards. Entering Wave 2 (Phase 06 — stories, reels and discovery).

- Current phase: Wave 2 — Phase 06 (stories, reels and discovery)
- NEXT STEP: Implement Phase 06 story API (audience-checked reads, view tracking with HyperLogLog, replies/reactions/polls/highlights, BullMQ fake-clock expiry purge), reels metadata/playback, hashtags/mentions, Explore trending read models, and Meilisearch/autocomplete search with seen-content suppression.
- Last green commit: pending Wave 1 commit on `main`.
- In-flight branch: `main` (ready for `phase-06-stories-discovery`).
- Completed (Wave 1):
  - Shared packages: `@genx/logger`, `@genx/config`, `@genx/errors`, `@genx/cursor`, `@genx/feature-flags`, `@genx/event-contracts`, `@genx/testing`, `@genx/i18n` (`en`/`hi`), `@genx/tsconfig`, `@genx/eslint-config`, `@genx/ui-kit` (5 themes: Dark/Neon/Cyberpunk/Light/System + 9 accessible UI components).
  - Tooling & CI: `tools/context/refresh.ts` + `scanners.ts` generating live indexes (`API_INDEX`, `DB_INDEX`, `EVENT_CATALOG`, `FLAGS`, `ROUTES`, `SERVICE_CATALOG`, `REPO_MAP`); `scripts/check-guards.ts` (`pnpm guards`); `.github/workflows/ci.yml` + `.gitleaks.toml`.
  - Phase 02 gaps: OAuth callback + `ENABLE_MOCK_OAUTH` fallback, WebAuthn passkeys (`ENABLE_WEBAUTHN`), Mailpit email fallback (`AUTH_EMAIL_MODE`), `identity.login.alert.v1` outbox event, migration `20261126100000_oauth_passkeys_alerts`.
  - Phase 03 gaps: unfollow/unblock, follow request listing & idempotent accept/decline (`FollowRequestOperation`), preference listing/removal, verification requests, presence visibility (`20261126100000_social_requests_presence`).
  - Phase 04 gaps: post scheduling (`scheduledAt`) + fake-clock `ScheduledPostPublisher`, single post detail, unarchive/unpin, saved Collections CRUD (`20261126100000_collections_scheduling`).
  - Phase 05 gaps: conversations/messages listing, media/voice attachments, message forward/star, SSRF-guarded link previews (`ENABLE_LINK_PREVIEWS`), Redis presence with privacy controls (`20261126100000_attachments_stars_forward`).
  - Gateway & Web: `apps/api-gateway` wired for all new endpoints; `apps/web` upgraded with `@genx/ui-kit`, `@genx/i18n`, `AppShell`, `MediaCarousel`, upgraded `LiveFeed` & `ProfileSettings`, plus `/u/[userId]`, `/post/[id]`, `/messages`, `/messages/[conversationId]`, `/notifications`, `/verify-email`, `/oauth/callback`, `/explore` (12 Next.js routes built cleanly).
- Open blockers / deferred external checks: Docker Desktop daemon was not running during Wave 1 verification, so live PostgreSQL/Redis/RabbitMQ/LocalStack integration tests and `prisma migrate deploy` against live containers remain `UNVERIFIED-ENV` until Docker is started; live OAuth secrets & external notification endpoints remain feature-flagged.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped). `pnpm` invoked via `npx pnpm`.
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`.
