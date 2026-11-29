# ADR 0004 — 100k Concurrent Users Backend & Media Scale Architecture

- **Date:** 2026-11-29
- **Status:** Proposed for Phase 3

## Context
`docs/ARCHITECTURE_AUDIT.md` identified specific bottlenecks that block scaling GenX from ~100 users to ~100,000 concurrent users:
1. Process-local `Map` rate limiters and caches (`InMemoryRateLimiter`, `ExploreTrendingService` 5-min cache, `DmCallCoordinator` timers, `typingThrottle`, local `io.sockets.sockets` iteration).
2. `content-service/src/redis-feed-cache.ts` uses a custom plaintext TCP `RedisRespClient` with no TLS (`rediss://`) or `AUTH`, failing against managed Redis (Upstash).
3. `FeedItem` follower fan-out is disabled (`ENABLE_HYBRID_FANOUT=false`, `worker:fanout` unscheduled), so `GET /v1/feed` only returns self-posts.
4. `listPostCommentsV2` (`comment-queries.ts:220-239`) executes an `N+1` `prisma.comment.findMany` loop per page, and `PostCard` fires 3 extra requests per card.
5. Media delivery relies on 15-minute per-response SigV4 presigned GET URLs with no server-side post image variants or video thumbnails/transcoding.

## Decision
1. **Stateless Replicas + Shared Redis (`ioredis`):**
   - Replace plaintext `RedisRespClient` in `content-service` with `ioredis` supporting `rediss://` TLS + `AUTH` so feed cache and HyperLogLog counters work against Upstash/managed Redis.
   - Provide a Redis-backed rate-limiter adapter in `@genx/resilience` (`RedisRateLimiter` with `InMemoryRateLimiter` fallback when `REDIS_URL` is absent) so multi-instance deployments share rate limits.
   - Route presence and active-conversation checks through `RedisPresenceStore` / Redis pub-sub instead of local `io.sockets.sockets` loops.
2. **Eliminate Read Waterfalls & N+1 Queries:**
   - Batch-hydrate `PostCard` author, preview comments, and viewer state in `GET /v1/feed` (zero 3x per-card HTTP waterfall).
   - Replace `listPostCommentsV2`'s `Promise.all(topIds.map(...))` with a single batched `parentCommentId: { in: topIds }` query.
3. **Async Fan-Out & Media Variants Off the Request Path:**
   - Enable inline/outbox-backed hybrid fan-out for normal authors (pull-on-read for high-fanout accounts) so follower feeds work immediately without blocking HTTP requests.
   - Keep direct-to-S3 presigned PUT uploads, add client-side canvas pre-compression (`<= 1920px` WebP/JPEG) and generate CDN-cacheable public/immutable resized variants (`thumb`, `feed`) + video poster thumbnails asynchronously.
   - All new DB migrations must be additive (`ALTER TABLE ... ADD COLUMN` / `CREATE INDEX CONCURRENTLY` or standard additive Prisma migrations) with documented rollback steps.

## Alternatives Considered
- **Rewrite services in Go/Rust:** Unnecessary churn; TypeScript + Fastify + Postgres + Redis scales cleanly to 100k concurrent users once state is externalized from process memory and queries are batched.
- **Proxy all media through API Gateway:** Would saturate gateway bandwidth and memory; direct browser-to-S3 PUT + CDN-cached GET keeps app servers light.

## Consequences
- Every service remains horizontally scalable behind a load balancer with zero sticky-memory domain state.
- Any schema migration required in Phase 3 is tested locally against disposable Docker Postgres and documented with exact production apply + rollback commands for the owner.
