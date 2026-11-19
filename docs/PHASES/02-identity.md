# Phase 02 — identity and account safety

- [x] Define validated public registration and session contracts.
- [x] Create auth service process, environment schema and health probes.
- [x] Add database schema/migration for accounts, credentials, sessions and transactional outbox.
- [~] Implement PostgreSQL repository and Argon2id password flow (adapter and migration generated; DB integration is UNVERIFIED-ENV).
- [~] Add short-lived access tokens, rotating refresh cookies and reuse detection (rotation/reuse-family logic is unit-tested; PostgreSQL replay integration test is gated on `AUTH_DATABASE_URL`).
- [~] Add verification, OAuth, TOTP, device sessions and age-gate policies (purpose-bound email verification token and durable activation operation are ready; delivery/OAuth/TOTP/device work remains).
- [~] Mount typed routes in API gateway and add integration tests against PostgreSQL (register route composition is tested; PostgreSQL integration remains UNVERIFIED-ENV).

Exit criteria: real auth persistence, rotation replay test and gateway contract tests are green. This first increment is a contract/migration foundation only; it does not issue sessions.
