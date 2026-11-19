# Environment limits

At scaffold time, Node 22 and npm were present. pnpm, Docker, data services and Git metadata were unavailable or not verified. Run `scripts/verify-on-host.ps1` after installing pnpm to update `docs/VERIFY_REPORT.md`. The auth replay test requires migrated PostgreSQL and `AUTH_DATABASE_URL`: `pnpm --filter @genx/auth-service test:integration`. Social graph persistence requires migrated PostgreSQL and `USER_DATABASE_URL`: `pnpm --filter @genx/user-service test:integration`.
