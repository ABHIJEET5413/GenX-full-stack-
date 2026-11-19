# GenX specification digest

GenX is a Gen-Z social platform combining visual social, communities, messaging, calls, games, watch parties and matchmaking. Brand direction: dark editorial surfaces, electric lime accents and selective glass effects. Themes must support Dark, Neon, Cyberpunk, Light and System.

Architecture is a pnpm/Turborepo monorepo: Next.js web, Fastify BFF and Node services, plus Spring Boot services. Services own data and communicate through versioned contracts and events. Writers use transactional outbox; consumers use inbox/idempotency. API composition belongs at the gateway. Use UUIDv7/ULID, cursor pagination, optimistic concurrency, and idempotency keys.

Non-negotiable guards: object-store presigned uploads; Redis/Postgres for domain state; horizontally-scaled Socket.io with Redis adapter; no N+1 or offset pagination; no synchronous side effects in handlers; TURN in WebRTC; 15-minute access plus rotating refresh tokens; Prisma migrations only; tests/CI/metrics; precise transport/storage wording; scheduled story purge; reporting, blocking and data rights before public release.

Local fallbacks: MinIO, Mailpit, mock OIDC, dev VAPID, and local Kafka/Redpanda. Secrets stay out of git. All service boundaries validate inputs and environment. Health, readiness, metrics, structured logs and graceful shutdown are standard.
