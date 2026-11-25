# Phase 06 — stories, reels and discovery

Prerequisite: Phase 04 media/content pipeline.

1. [x] Add stories, audience controls, reactions, replies, polls/questions and view tracking (Redis HyperLogLog + `StoryView`, audience enforcement for `PUBLIC`/`FOLLOWERS`/`CLOSE_FRIENDS`/`CUSTOM`).
2. [x] Add highlight collections and scheduled story/object lifecycle purge (`StoryPurgeWorker` with injectable clock + S3 lifecycle `infra/s3/story-lifecycle.json`, protected highlight media).
3. [x] Add reel metadata/playback, hashtags, mentions, Explore and trending read models (`Post.kind = REEL`, `PostMention`, Redis Sorted Sets + Postgres fallback).
4. [x] Add autocomplete search contract and seen-content suppression (`services/search-service` port 3005 with Meilisearch + Postgres fallback, `RedisBloomSeenFilter`, gateway routes & Web UI).

Exit: fake-clock expiry test (`story-purge-worker.test.ts`) purges expired unhighlighted records; audience controls, Bloom suppression, search indexing lag metrics, and gateway/Web UI routes pass unit/build verification (`UNVERIFIED-ENV` for live Postgres/Docker integration run).
