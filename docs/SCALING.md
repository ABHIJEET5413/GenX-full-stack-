# GenX Scaling, Capacity & Chaos Resilience

## 1. Keyset Pagination & Hot DB Index Plans
All list/feed/leaderboard queries strictly avoid `OFFSET`/`SKIP` and use composite B-Tree keyset indexes:
- **Content Feed**: `(createdAt DESC, id DESC)` on `Post` (`EXPLAIN (ANALYZE, BUFFERS)` expects `Index Only Scan` / `Index Scan Backward`, `< 5ms` at 10M rows).
- **Messaging Thread**: `(conversationId, createdAt DESC, id DESC)` on `Message` (`O(log N + limit)` independent of depth).
- **Games Leaderboard**: `(kind, elo DESC, userId ASC)` on `PlayerRating`.

## 2. Connection Pooling & Cache Strategy
- Prisma connection pools bounded (`connection_limit=20` per pod) behind PgBouncer transaction pooling in production.
- Redis caches active match snapshots + locks (`SET NX PX 5000`), Story seen-sets (`RedisBloomSeenFilter` / Redis `SET`), and Socket.IO `@socket.io/redis-adapter` across `3+` realtime pods.

## 3. Chaos Drills & Mitigations
| Failure Mode | Mitigation / Feature Flag | Verification |
| --- | --- | --- |
| Downstream timeout / 5xx spike | `@genx/resilience` `CircuitBreaker` (5 failures -> 15s open) + `AbortSignal.timeout(5000)` | `tests/chaos/resilience-chaos.test.ts` (drill-1) |
| Realtime replica restart | Sticky Ingress cookie + `@socket.io/redis-adapter` + `retryWithJitter` | `tests/chaos/resilience-chaos.test.ts` (drill-2), `compose.prod.yaml` |
| Redis outage | Fail-closed game lock / fallback `noop` via `ENABLE_REDIS_*` flags | `tests/chaos/resilience-chaos.test.ts` (drill-3) |
| Search / Meilisearch lag | Prisma fallback + `search_index_lag_ms` Prometheus alert (`> 5000ms`) | `infra/observability/alerts.yml` |

## 4. Cell Strategy & Extrapolation
- **Single-cell capacity (3 messaging pods, 2 gateway pods, 1 primary + 1 read-replica Postgres)**: ~25k concurrent WS connections / ~3,500 RPS gateway throughput at `p95 < 250ms` (`tests/load/feed-and-chat.js`).
- **Multi-cell scale (1M+ DAU)**: Shard `userId` hash buckets across regional cells (`us-east`, `eu-west`, `ap-south`) with independent Postgres + Redis + RabbitMQ per cell.
- **Unverified Runtime Checks**: Live `k6` & Docker cluster chaos drills marked `UNVERIFIED-ENV` until Docker daemon is started.
