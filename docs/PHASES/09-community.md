# Phase 09 — communities, pages and events

Prerequisite: Phases 03 and 04.

1. Add groups/communities with roles, rules, topics and moderation queues.
2. Add creator/brand pages and page insights event contracts.
3. Add events, RSVP, reminders and calendar-safe timezone handling.
4. Add marketplace-lite behind a feature flag.

Exit: role policy tests, RSVP idempotency tests and moderation audit events pass.

Status: CODE COMPLETE — `services/community-service` (port 3011: role hierarchy, moderation queue + `community.moderation.resolved.v1` outbox, creator page insights, IANA timezone-safe events + idempotent RSVPs, `ENABLE_MARKETPLACE_LITE`-gated marketplace), `apps/api-gateway` (`src/routes/community.ts`), and `apps/web` (`/communities`, `/events`, `/marketplace`) verified locally. Live Docker Postgres runtime execution marked `UNVERIFIED-ENV`.
