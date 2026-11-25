# Phase 08 — play and matchmaking

Prerequisite: Phase 05 realtime and Phase 02 identity.

1. Build server-authoritative game sessions, Redis presence/locks and replay-safe moves.
2. Ship Tic Tac Toe, Rock Paper Scissors, Guess the Word, Chess, Ludo and Flappy Bird adapters.
3. Add ELO, leaderboards, spectators and rematch flows.
4. Add Explore blind-date queue, compatibility policy and reveal flow.

Exit: property-based game-engine tests pass and no game state exists in process memory.

Status: CODE COMPLETE — `services/game-service` (9 tests incl. `fast-check` properties), `services/matchmaking-service` (4 tests), `apps/api-gateway` (`src/routes/play.ts`, 16 gateway tests), and `apps/web` (`/play`, `/play/[matchId]`, `/matchmaking`) verified locally. Live Docker Postgres/Redis runtime execution marked `UNVERIFIED-ENV`.
