# Phase 02 — identity and account safety

- [x] Define validated public registration and session contracts.
- [x] Create auth service process, environment schema and health probes.
- [x] Add database schema/migration for accounts, credentials, sessions and transactional outbox.
- [x] Implement PostgreSQL repository and Argon2id password flow (local PostgreSQL migration and service checks verified).
- [x] Add short-lived access tokens, rotating refresh cookies and reuse detection (real PostgreSQL replay integration test verifies that token reuse revokes the complete session family).
- [~] Add verification, OAuth, TOTP, device sessions and age-gate policies (purpose-bound email verification, durable activation, PostgreSQL-verified device-session management, and encrypted TOTP enrollment/login challenge are ready; delivery/OAuth/age-gate work remains).
- [x] Mount typed routes in API gateway and add integration tests against PostgreSQL (gateway composition, auth persistence, and session-family replay checks are green).

Exit criteria: real auth persistence, rotation replay test and gateway contract tests are green. OAuth, TOTP, live verification delivery, device sessions, and age-gate policies remain outstanding.
