# GenX roadmap

**SESSION UPDATE:** Phase 08 (`game-service` with 6 server-authoritative games + Redis locks/presence + ELO/leaderboards/rematches, `matchmaking-service` blind-date queue/chat/reveal, Gateway routes, and Web `/play`, `/play/[matchId]`, `/matchmaking` UI) is complete and verified locally. Ready for Phase 09 on user approval.

**NEXT STEP:** Await user confirmation before starting Phase 09 (`communities`, `pages`, `events`, `memories`, and `marketplace-lite`).

- [x] 00 — engineering operating system and context system
- [x] 01 — web experience foundation and design language
- [~] 02 — identity, sessions and account safety (code complete; live OAuth secrets & Docker DB migration check UNVERIFIED-ENV)
- [~] 03 — social graph, profiles and privacy controls (code complete; Docker DB integration check UNVERIFIED-ENV)
- [~] 04 — content, media and feed read model (code complete; Docker DB/Redis/S3 run UNVERIFIED-ENV)
- [~] 05 — realtime messaging and notifications (code complete; live notification endpoints & Docker integration run UNVERIFIED-ENV)
- [~] 06 — stories, reels and discovery (code complete; Docker DB/Meilisearch integration check UNVERIFIED-ENV)
- [~] 07 — calls, live and watch parties (code complete incl. TURN/P2P/LiveKit `call-service`, `live-service`, `watch-service`, Gateway, and Floating PiP / `/calls` / `/live` / `/watch` Web UI; Docker coturn/LiveKit/DB runtime UNVERIFIED-ENV)
- [~] 08 — server-authoritative games and matchmaking (code complete: `game-service` + 6 engines + property tests, `matchmaking-service` blind-date flow, Gateway & Web `/play`/`/matchmaking` UI; live Docker Postgres/Redis runtime check UNVERIFIED-ENV)
- [ ] 09 — communities, pages, events and marketplace
- [ ] 10 — creator tools, search and recommendations
- [ ] 11 — trust, safety, data rights and administration
- [ ] 12 — observability, resilience and security controls
- [ ] 13 — delivery infrastructure and deployment
- [ ] 14 — integration, contract and E2E quality gates
- [ ] 15 — load, chaos and scaling evidence
- [ ] 16 — release readiness
