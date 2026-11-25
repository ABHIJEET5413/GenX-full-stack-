# Current state

- Session update: Phase 15 (Load, Chaos & Scaling Evidence) completed and verified locally (`pnpm test:chaos` 3/3 drills passing, `pnpm guards`, `pnpm context:refresh`). Merged to `main`; paused to ask before starting final Phase 16.

- Current phase: Awaiting user approval for Phase 16 (release readiness)
- NEXT STEP: Ask user before starting Phase 16 (`16-release.md`).
- Last green commit: Phase 15 merged onto `main`
- In-flight branch: `main`
- Completed (Wave 6 / Phase 15):
  - `tests/load/`: `k6` profiles (`feed-and-chat.js` with `p95 < 250ms` & `socket-fanout.js`).
  - `tests/chaos/` & `scripts/chaos-drill.sh`: Fault-injection drills (`pnpm test:chaos`) verifying timeout circuit-breaker trip/recovery, jittered retry under replica loss, and fail-closed Redis outage behavior.
  - `docs/SCALING.md`: Keyset DB index plans, PgBouncer pool limits, cell sharding strategy, and capacity extrapolation.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally, so live Postgres/coturn/LiveKit runtime checks remain `UNVERIFIED-ENV`.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`.
