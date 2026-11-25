# Current state

- Session update: Phase 14 (Integration, Contract & E2E Quality Gates) completed and verified across the full workspace (`pnpm test:contracts`, `pnpm typecheck`, `pnpm test`, `pnpm guards`, `pnpm context:refresh`). Merged to `main`; paused to ask before starting Phase 15.

- Current phase: Awaiting user approval for Phase 15 (load, chaos and scaling evidence)
- NEXT STEP: Ask user before starting Phase 15 (`15-scale-resilience.md`).
- Last green commit: Phase 14 merged onto `main`
- In-flight branch: `main`
- Completed (Wave 6 / Phase 14):
  - `tests/contracts/`: Cross-service request & `TOPIC_REGISTRY` contract verification (`pnpm test:contracts`) with Vitest coverage thresholds.
  - `tests/e2e/` & `lighthouserc.json`: Desktop/mobile Playwright critical route E2E specs and Lighthouse CI quality assertions.
  - Full workspace `pnpm typecheck` and `pnpm test` across all packages and microservices.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally, so live Postgres/coturn/LiveKit runtime checks remain `UNVERIFIED-ENV`.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`.
