# Phase 05 — messaging and notifications

Prerequisite: Phase 02 and Redis/RabbitMQ local composition.

1. [~] Add conversation, membership, partitioned messages and message-request data models (PostgreSQL-verified conversation, membership, idempotent messages and outbox models exist; partitioning and message requests are pending).
2. [~] Implement Socket.io gateway with Redis adapter, cross-replica delivery test, typing and receipts (JWT-authenticated member rooms, durable idempotent delivery/read receipts, feature-flagged Redis adapter, locally verified cross-replica typing delivery, and RabbitMQ-confirmed durable outbox publishing exist; application-message realtime fan-out remains pending).
3. [~] Add replies, reactions, edit, unsend, pin, archive, mute, search and vanish jobs (idempotent same-conversation replies, sender-authorized edit/unsend, member-scoped idempotent reactions/mute/archive preferences with durable outbox events, member-scoped keyset-paginated search, and a stateless idempotent vanish worker exist; pinning remains pending).
4. [~] Build grouped notification inbox, in-app delivery and email/push adapters (PostgreSQL-verified grouped inbox, recipient-scoped reads, idempotent outbox consumption that respects mute preferences, and feature-flagged durable HTTP delivery adapters with retry state/idempotency keys exist; provider endpoint verification is pending).

Exit: cross-replica delivery and idempotent consumer tests pass; message p95 evidence is recorded.
