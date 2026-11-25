# GenX roadmap

**SESSION UPDATE:** Phase 06 (stories, reels, discovery, and search-service) is code-complete and verified via TypeScript, Vitest unit/fake-clock suites, Next.js build (14 routes), and architectural guards. Next is Phase 07 (calls, live, and watch parties).

**NEXT STEP:** Begin Phase 07 in short modular slices: Slice 7A (`call-service` TURN credentials, signaling & call history) -> Slice 7B (LiveKit/watch-service) -> Slice 7C (Gateway & Web PiP call + watch party UI).

- [x] 00 — engineering operating system and context system
- [x] 01 — web experience foundation and design language
- [~] 02 — identity, sessions and account safety (code complete; live OAuth secrets & Docker DB migration check UNVERIFIED-ENV)
- [~] 03 — social graph, profiles and privacy controls (code complete; Docker DB integration check UNVERIFIED-ENV)
- [~] 04 — content, media and feed read model (code complete; Docker DB/Redis/S3 run UNVERIFIED-ENV)
- [~] 05 — realtime messaging and notifications (code complete; live notification endpoints & Docker integration run UNVERIFIED-ENV)
- [~] 06 — stories, reels and discovery (code complete incl. stories API/stickers/highlights, fake-clock purge, reels, hashtags/mentions, Explore + Bloom suppression, `search-service`, and Web UI; Docker DB/Meilisearch integration check UNVERIFIED-ENV)
- [ ] 07 — calls, live and watch parties
- [ ] 08 — server-authoritative games and matchmaking
- [ ] 09 — communities, pages, events and marketplace
- [ ] 10 — creator tools, search and recommendations
- [ ] 11 — trust, safety, data rights and administration
- [ ] 12 — observability, resilience and security controls
- [ ] 13 — delivery infrastructure and deployment
- [ ] 14 — integration, contract and E2E quality gates
- [ ] 15 — load, chaos and scaling evidence
- [ ] 16 — release readiness
