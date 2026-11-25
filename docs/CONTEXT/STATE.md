# Current state

- Session update: Phase 10 (Creator Link-in-Bio, Insights, Explainable Experiment-backed Recommendations with `fast-check` property tests, Test-Mode Subscriptions/Tips behind `ENABLE_CREATOR_MONETIZATION`, and Web `/studio`) completed and verified locally via TypeScript, Vitest suites, Next.js production build (23 routes), and 5 architectural guards (172 TS files). Merged to `main`; paused to ask before starting Phase 11.

- Current phase: Awaiting user approval for Phase 11 (trust, safety, data rights and administration)
- NEXT STEP: Ask user before starting Phase 11 (`11-trust-data-rights.md`).
- Last green commit: Phase 10 merged onto `main`
- In-flight branch: `main`
- Completed (Wave 4 / Phase 10):
  - `services/recommendation-service` (port 3012): Deterministic explainable ranking (`rankCandidates`) + `assignExperimentVariant` bucketing + cold-start `fallbackUsed` explanations, link-in-bio CRUD, creator insights aggregation, and `ENABLE_CREATOR_MONETIZATION`-gated test-mode subscriptions & tips. Verified with `fast-check` property & HTTP tests (2/2 tests).
  - `apps/api-gateway` & `apps/web`: Wired `src/routes/creator.ts` (7 test files / 18 tests passing) and built `/studio` route.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally, so live Postgres/coturn/LiveKit runtime checks remain `UNVERIFIED-ENV`.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`.
