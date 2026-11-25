# GenX roadmap

**SESSION UPDATE:** Wave 1 (foundation repair, design system, shared packages, CI/guards, and Phase 02–05 code gaps) is complete and unit/build-verified. Entering Phase 06 (stories, reels and discovery).

**NEXT STEP:** Build Phase 06 stories API, audience-checked reads, HyperLogLog view tracking, interactive stickers, highlights, fake-clock expiry purge, reels, hashtags/mentions, Explore trending read models, and autocomplete search with seen-content suppression.

- [x] 00 — engineering operating system and context system
- [x] 01 — web experience foundation and design language
- [~] 02 — identity, sessions and account safety (code complete incl. OAuth callback, passkeys, Mailpit fallback, login alerts; live OAuth secrets & Docker DB migration check UNVERIFIED-ENV)
- [~] 03 — social graph, profiles and privacy controls (code complete incl. follow requests, unfollow/unblock, preferences, verification requests, presence visibility, public profile page; Docker DB integration check UNVERIFIED-ENV)
- [~] 04 — content, media and feed read model (code complete incl. scheduling + fake-clock worker, collections, carousels, alt-text, single post view; Docker DB/Redis/S3 run UNVERIFIED-ENV)
- [~] 05 — realtime messaging and notifications (code complete incl. conversations/messages lists, attachments, forward, star, SSRF-safe link previews, Redis presence, full web inbox/thread/notifications UI; live notification endpoints & Docker integration run UNVERIFIED-ENV)
- [~] 06 — stories, reels and discovery (story DB foundation migrated; story API, purge job, reels & discovery next)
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
