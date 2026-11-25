# GenX roadmap

**SESSION UPDATE:** All Phases 00–16 of GenX `v1.0.0` are complete and verified locally. See `docs/RELEASE_CHECKLIST.md` and `docs/RELEASE_NOTES_v1.0.0.md`.

**NEXT STEP:** Start Docker/staging infrastructure to run `UNVERIFIED-ENV` live DB migrations, `k6` load tests, and Playwright browser E2E before production GA.

- [x] 00 — engineering operating system and context system
- [x] 01 — web experience foundation and design language
- [~] 02 — identity, sessions and account safety (code complete; live OAuth secrets & Docker DB migration check UNVERIFIED-ENV)
- [~] 03 — social graph, profiles and privacy controls (code complete; Docker DB integration check UNVERIFIED-ENV)
- [~] 04 — content, media and feed read model (code complete; Docker DB/Redis/S3 run UNVERIFIED-ENV)
- [~] 05 — realtime messaging and notifications (code complete; live notification endpoints & Docker integration run UNVERIFIED-ENV)
- [~] 06 — stories, reels and discovery (code complete; Docker DB/Meilisearch integration check UNVERIFIED-ENV)
- [~] 07 — calls, live and watch parties (code complete incl. TURN/P2P/LiveKit `call-service`, `live-service`, `watch-service`, Gateway, and Floating PiP / `/calls` / `/live` / `/watch` Web UI; Docker coturn/LiveKit/DB runtime UNVERIFIED-ENV)
- [~] 08 — server-authoritative games and matchmaking (code complete: `game-service` + 6 engines + property tests, `matchmaking-service` blind-date flow, Gateway & Web `/play`/`/matchmaking` UI; live Docker Postgres/Redis runtime check UNVERIFIED-ENV)
- [~] 09 — communities, pages, events and marketplace (code complete: `community-service` roles/moderation/pages/events/RSVP/`ENABLE_MARKETPLACE_LITE`, Gateway & Web `/communities`/`/events`/`/marketplace` UI; live Docker Postgres runtime check UNVERIFIED-ENV)
- [~] 10 — creator tools, search and recommendations (code complete: `recommendation-service` explainable ranking + experiment hooks + property tests, link-in-bio, creator insights, flagged test-mode tips/subscriptions, Gateway & Web `/studio` UI; live Docker Postgres runtime check UNVERIFIED-ENV)
- [~] 11 — trust, safety, data rights and administration (code complete: `trust-admin-service` reports/appeals/audit logs, export/delete sagas, age-gate + teen defaults, RBAC/ABAC, Gateway & Web `/privacy` UI; live Docker Postgres runtime check UNVERIFIED-ENV)
- [~] 12 — observability, resilience and security controls (code complete: `@genx/resilience`, circuit breakers, SSRF guard, CSP/traceparent headers, `/metrics`, Prometheus/Grafana/SLO alerts, CI SBOM; live Docker observability stack UNVERIFIED-ENV)
- [~] 13 — delivery infrastructure and deployment (code complete: non-root Dockerfiles, Compose dev/prod, Helm/K8s HPA/PDB/NetworkPolicy/sticky Ingress, Terraform, ArgoCD, CI CodeQL; live Docker daemon runtime UNVERIFIED-ENV)
- [~] 14 — integration, contract and E2E quality gates (code complete: `tests/contracts/`, Playwright desktop/mobile E2E spec, `lighthouserc.json`, coverage thresholds, full `pnpm typecheck` + `pnpm test` + `pnpm guards`; live Testcontainers/Playwright browser runtime UNVERIFIED-ENV)
- [~] 15 — load, chaos and scaling evidence (code complete: `tests/load/` k6 profiles, `tests/chaos/` fault drills `pnpm test:chaos`, `scripts/chaos-drill.sh`, `docs/SCALING.md`; live k6/Docker chaos UNVERIFIED-ENV)
- [~] 16 — release readiness (complete: `v1.0.0` release notes, `docs/RELEASE_CHECKLIST.md`, `ONCALL.md`, `ROLLBACK.md`, full workspace verification & tag `v1.0.0`; live staging Docker/DB/E2E runtime UNVERIFIED-ENV)
