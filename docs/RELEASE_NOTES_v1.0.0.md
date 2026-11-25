# GenX Platform Release Notes — v1.0.0

## Architecture Summary
GenX `v1.0.0` delivers the complete modular monorepo social platform across Phases 00–16:
- **Apps**: `apps/web` (Next.js 15 App Router, 24 routes, 5 UI themes, EN/HI i18n, Floating Call PiP), `apps/api-gateway` (Fastify gateway with JWT verification, CSP/security headers, W3C `traceparent`, `/metrics`, circuit breakers, and jittered retries).
- **Shared Packages**: `@genx/config`, `@genx/cursor`, `@genx/errors`, `@genx/eslint-config`, `@genx/event-contracts` (30+ versioned events), `@genx/feature-flags`, `@genx/i18n`, `@genx/logger`, `@genx/resilience`, `@genx/shared-types`, `@genx/testing`, `@genx/ui-kit`.
- **Microservices (Ports 3001–3013)**:
  - `auth-service` (3001), `user-service` (3002), `content-service` (3003), `messaging-service` (3004), `search-service` (3005), `call-service` (3006), `live-service` (3007), `watch-service` (3008), `game-service` (3009 — 6 deterministic engines + Redis locks + ELO), `matchmaking-service` (3010 — Explore blind-date queue & reveal), `community-service` (3011 — roles, moderation, pages, events, flagged marketplace), `recommendation-service` (3012 — explainable ranker, experiment hooks, link-in-bio, insights, flagged monetization), `trust-admin-service` (3013 — reports, appeals, audit logs, export/delete sagas, age-gate + teen defaults, RBAC/ABAC).
- **Infrastructure & Quality Gates**: Multi-stage non-root Dockerfiles, Compose base/dev/prod, Helm/K8s (HPA, PDB, NetworkPolicy, sticky Ingress), Terraform, ArgoCD, Prometheus/Grafana/SLO alerts, CI matrix + gitleaks + CodeQL + SBOM, consumer contracts (`pnpm test:contracts`), chaos drills (`pnpm test:chaos`), Playwright E2E, Lighthouse CI, and `k6` load profiles.
