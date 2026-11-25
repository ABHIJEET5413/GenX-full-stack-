# Current state

- Session update: Phase 09 (Communities, Roles, Moderation Queue + Audit Outbox, Creator Pages & Insights, Calendar/IANA-safe Events & Idempotent RSVPs, and `ENABLE_MARKETPLACE_LITE`-gated Marketplace) completed and verified locally via TypeScript, Vitest suites, Next.js production build (22 routes), and 5 architectural guards (164 TS files). Merged to `main`; paused to ask before starting Phase 10.

- Current phase: Awaiting user approval for Phase 10 (creator tools, search and recommendations)
- NEXT STEP: Ask user before starting Phase 10 (`10-creator-search.md`).
- Last green commit: Phase 09 merged onto `main`
- In-flight branch: `main`
- Completed (Wave 4 / Phase 09):
  - `services/community-service` (port 3011): Community creation/join, role hierarchy enforcement (`OWNER > ADMIN > MODERATOR > MEMBER`), moderation report & resolution queue with `community.moderation.resolved.v1` outbox event, creator pages & insight metrics (`community.page.insight-recorded.v1`), IANA timezone-validated event scheduling (`formatEventReminder`) with idempotent RSVPs, and feature-flagged marketplace-lite (`ENABLE_MARKETPLACE_LITE`).
  - `apps/api-gateway` & `apps/web`: Wired `src/routes/community.ts` (tested across 6 gateway suites / 17 tests) and built `/communities`, `/events`, and `/marketplace` routes.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally, so live Postgres/coturn/LiveKit runtime checks remain `UNVERIFIED-ENV`.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`.
