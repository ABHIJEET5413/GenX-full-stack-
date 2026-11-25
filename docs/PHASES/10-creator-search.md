# Phase 10 — creator, search and recommendations

Prerequisite: content, community and analytics events.

1. Add scheduling, link-in-bio and creator insights APIs.
2. Index public profiles/content through versioned events into search.
3. Add recommendation-service contracts, experiment hooks and explainable fallbacks.
4. Add subscriptions/tips in test mode behind flags.

Exit: search index lag is observable; ranking has deterministic fixture/property tests.

Status: CODE COMPLETE — `services/search-service` (`search_index_lag_ms` telemetry), `services/recommendation-service` (port 3012: deterministic explainable ranking with `fast-check` property tests, experiment bucketing, link-in-bio, creator insights, and `ENABLE_CREATOR_MONETIZATION` test-mode subscriptions/tips), Gateway (`src/routes/creator.ts`), and Web (`/studio`) verified locally. Live Docker Postgres runtime check marked `UNVERIFIED-ENV`.
