# GenX roadmap

**SESSION UPDATE:** Phase 07 (`call-service`, `live-service`, `watch-service`, Gateway media-realtime composition, and Web Floating PiP / `/calls` / `/live` / `/watch` UI) is complete and verified. Next is Phase 08 (games & blind-date matchmaking).

**NEXT STEP:** Build Phase 08 in short slices: Slice 8A (`services/game-service` + 6 game engines + property tests) -> Slice 8B (`services/matchmaking-service`) -> Slice 8C (Gateway & Web `/play` / `/matchmaking` UI).

- [x] 00 — engineering operating system and context system
- [x] 01 — web experience foundation and design language
- [~] 02 — identity, sessions and account safety (code complete; live OAuth secrets & Docker DB migration check UNVERIFIED-ENV)
- [~] 03 — social graph, profiles and privacy controls (code complete; Docker DB integration check UNVERIFIED-ENV)
- [~] 04 — content, media and feed read model (code complete; Docker DB/Redis/S3 run UNVERIFIED-ENV)
- [~] 05 — realtime messaging and notifications (code complete; live notification endpoints & Docker integration run UNVERIFIED-ENV)
- [~] 06 — stories, reels and discovery (code complete; Docker DB/Meilisearch integration check UNVERIFIED-ENV)
- [~] 07 — calls, live and watch parties (code complete incl. TURN/P2P/LiveKit `call-service`, `live-service`, `watch-service`, Gateway, and Floating PiP / `/calls` / `/live` / `/watch` Web UI; Docker coturn/LiveKit/DB runtime UNVERIFIED-ENV)
- [ ] 08 — server-authoritative games and matchmaking
- [ ] 09 — communities, pages, events and marketplace
- [ ] 10 — creator tools, search and recommendations
- [ ] 11 — trust, safety, data rights and administration
- [ ] 12 — observability, resilience and security controls
- [ ] 13 — delivery infrastructure and deployment
- [ ] 14 — integration, contract and E2E quality gates
- [ ] 15 — load, chaos and scaling evidence
- [ ] 16 — release readiness
