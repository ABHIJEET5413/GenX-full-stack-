# Current state

- Session update: Phase 06 (Stories, Highlights, Fake-Clock Purge, Reels, Hashtags/Mentions, Explore Trending, Bloom Seen-Content Suppression, `search-service`, Gateway composition, and Web UI) completed and unit/build-verified. Ready for Phase 07 (calls, live and watch parties).

- Current phase: Wave 3 — Phase 07 (calls, live and watch parties)
- NEXT STEP: Execute Phase 07 in short, low-token slices: Slice 7A (`services/call-service` TURN time-limited credentials, call signaling & call history) -> Slice 7B (`services/live-service` & `services/watch-service` synchronized YouTube/HLS party) -> Slice 7C (API Gateway + Web floating PiP call UI, Live & Watch Party pages).
- Last green commit: `8a51afb` on `main` (Wave 1); pending Phase 06 merge onto `main`.
- In-flight branch: `phase-06-stories-discovery`
- Completed (Wave 2 / Phase 06):
  - `services/content-service`: Migration `20261126120000_stories_reels_discovery`; Story feed/read/views (Redis HyperLogLog + DB), audience enforcement (`PUBLIC`/`FOLLOWERS`/`CLOSE_FRIENDS`/`CUSTOM`), reactions/replies/polls/questions, Highlights, fake-clock `StoryPurgeWorker` + `infra/s3/story-lifecycle.json`; Reels (`POST /v1/reels`, `GET /v1/reels`, `POST /v1/reels/view`), hashtag/mention extraction, Redis Sorted Set trending hashtags, Explore + `RedisBloomSeenFilter` (`SETBIT`/`GETBIT`).
  - `services/search-service` (port 3005): Golden-path Fastify service with Meilisearch + Postgres fallback, prefix autocomplete, cursor search, idempotent event consumer (`SearchEventIndexer`), and Prometheus `search_index_lag_ms` `/metrics` endpoint.
  - `apps/api-gateway`: Mounted all Phase 06 routes with relationship context forwarding for Story audience checks (`src/routes/discovery.ts`, `src/search-client.ts`).
  - `apps/web`: `StoryTray`, `/stories/[id]` viewer, `/reels` vertical snap feed, upgraded `/explore`, `/search`, and `AppShell` quick autocomplete (14 routes built cleanly).
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally, so live Postgres migrations/integration tests, live Redis/S3, and live Meilisearch remain `UNVERIFIED-ENV`.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped). Work directly in short slices (avoid heavy multi-agent workflows to stay well within quota).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MOCK_OAUTH`, `ENABLE_WEBAUTHN`, `AUTH_EMAIL_MODE`, `ENABLE_MEILISEARCH`.
