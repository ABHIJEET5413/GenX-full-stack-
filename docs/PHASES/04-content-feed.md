# Phase 04 — content, media and feed

Prerequisite: Phase 03 social graph; MinIO fallback.

1. [x] Build presigned/resumable media upload contract and media processing outbox workflow (direct signed uploads, durable multipart sessions, signed part URLs, completion and S3-compatible PUT/HEAD/multipart verification exist).
2. [x] Add posts, carousels, alt text, tags, location, archive, pin, comments, likes and saves (posts/carousels, media, per-media alt text, tags, location, archive/pin, threaded comments, likes and saves exist; PostgreSQL and local S3-compatible storage verification passed).
3. [x] Create keyset content APIs and a feed read model with cache-aside semantics (author-post and feed keyset APIs plus a persisted read model are PostgreSQL-verified; Redis adapter, safe fallback and live local cache-hit p95 verification exist).
4. [x] Add hybrid fan-out policy and feed ranking seams behind feature flags (policy, deterministic ranker seam and idempotent paginated follower fan-out worker exist; live worker scheduling remains deployment work).

Exit: object storage is the only upload path; post publishing is durably idempotent (PostgreSQL-verified); feed query-count contract, local Redis cache-hit p95, direct storage and multipart storage, and idempotent fan-out verification pass. The gateway-connected web feed publishes direct uploads and renders real media through short-lived signed download URLs.
