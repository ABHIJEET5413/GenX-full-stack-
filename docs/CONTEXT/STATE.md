# Current state

- Session update: Phase 12 (Observability, Resilience & Security Controls) completed and verified locally via TypeScript, Vitest suites (`@genx/resilience` 4/4, `@genx/api-gateway` 20/20), and 5 architectural guards (180 TS files). Merged to `main`; paused to ask before starting Phase 13.

- Current phase: Awaiting user approval for Phase 13 (delivery infrastructure and deployment)
- NEXT STEP: Ask user before starting Phase 13 (`13-delivery-infrastructure.md`).
- Last green commit: Phase 12 merged onto `main`
- In-flight branch: `main`
- Completed (Wave 5 / Phase 12):
  - `packages/resilience`: `CircuitBreaker`, `retryWithJitter`, `assertSafeExternalUrl` SSRF guard, `ensureTraceParent`, `DEFAULT_SECURITY_HEADERS`.
  - `apps/api-gateway`: Security headers & W3C `traceparent` hook, `/metrics` Prometheus endpoint, and circuit-broken `BaseHttpServiceClient` with `AbortSignal.timeout`.
  - `infra/observability/`, `docs/SLO.md`, `.github/workflows/ci.yml`: Prometheus scrape config, SLO burn-rate alerts, Grafana dashboard JSON, and CI `security-sbom` audit job.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally, so live Postgres/coturn/LiveKit runtime checks remain `UNVERIFIED-ENV`.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`.
