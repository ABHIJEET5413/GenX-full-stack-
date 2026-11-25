# Phase 14 — integration and experience quality

Prerequisite: deployed local composition.

1. Add Testcontainers integration tests, seeded migration checks and Pact contracts.
2. Add desktop/mobile Playwright flows for identity, content, chat and safety.
3. Add axe, visual regression, Lighthouse and offline/PWA checks.
4. Set coverage thresholds and architectural guard automation.

Exit: the release-critical test pyramid is green in CI.

Status: CODE COMPLETE — Consumer-driven contract suite (`tests/contracts/gateway-contracts.test.ts` + Vitest coverage thresholds), desktop/mobile Playwright E2E spec (`tests/e2e/playwright.config.ts`, `tests/e2e/genx-critical.spec.ts`), `lighthouserc.json`, full workspace `pnpm typecheck`, `pnpm test`, and `pnpm guards` verified locally. Live browser E2E/Testcontainers runtime marked `UNVERIFIED-ENV`.
