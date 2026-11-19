# Plan: identity foundation

1. Define public auth request and response contracts in a shared, validated package.
2. Add an auth-service Fastify composition root with fail-fast environment validation, probes and structured errors.
3. Add the initial Prisma migration for users, credentials, sessions, refresh-token reuse detection and an outbox.
4. Keep persistence behind a repository port until the database integration phase; never use process-local domain state.
5. Add a Fastify injection test for liveness and validate the new workspaces with TypeScript and tests.
