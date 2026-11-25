# Phase 15 — scale and resilience evidence

Prerequisite: Phase 13 and 14.

1. Run k6/Artillery profiles for feed, chat and socket delivery.
2. Capture DB EXPLAIN plans, cache hit behavior and connection-pool limits.
3. Run explicit chaos drills: replica loss, queue delay, Redis loss and dependency timeout.
4. Document scaled extrapolation, cell strategy and capacity limits.

Exit: SLO evidence and chaos reports exist; known limits have mitigations or release flags.

Status: CODE COMPLETE — `tests/load/` (`feed-and-chat.js`, `socket-fanout.js`), `tests/chaos/resilience-chaos.test.ts` (`pnpm test:chaos`), `scripts/chaos-drill.sh`, and `docs/SCALING.md` verified locally. Live `k6` & Docker cluster chaos drills marked `UNVERIFIED-ENV`.
