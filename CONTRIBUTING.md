# Contributing to GenX

Thank you for your interest in contributing to **GenX**! This project is built with strict architectural and safety guardrails so that every feature remains reliable, observable, and maintainable.

## Before You Start

1. Read [README.md](./README.md) and [AGENTS.md](./AGENTS.md).
2. Check [docs/CONTEXT/STATE.md](./docs/CONTEXT/STATE.md) and [docs/ROADMAP.md](./docs/ROADMAP.md) for current architecture status and conventions.
3. Ensure your local environment has **Node.js 22+** and **pnpm 9.15.4** (`corepack enable`), then run:

```bash
pnpm install
pnpm doctor
```

## Engineering Standards

All pull requests are checked against the following rules (enforced via `pnpm guards` and `.github/workflows/ci.yml`):

- **Strict TypeScript:** No explicit `: any` or `as any` in `apps/` or `services/`.
- **Bounded File Sizes:** Keep TypeScript/TSX source modules below 400 lines.
- **Keyset Pagination Only:** Never introduce `offset:` or `skip:` pagination in repository queries.
- **Database Migrations:** Use versioned Prisma migrations only (`prisma migrate dev` / `prisma migrate deploy`). Never use `prisma db push`.
- **Idempotency & Outbox:** Validate every API boundary with Zod, require idempotency keys on mutations, and emit async side effects through the transactional outbox.
- **Object Storage:** Media uploads must use presigned object-storage URLs — never write user uploads to local disk.
- **Health Probes & Feature Flags:** Every service exposes `/health/live` and `/health/ready`; gate external credentials or optional infrastructure behind feature flags.
- **Accurate Security Wording:** Describe transport and persistence accurately (TLS in transit, server-persisted messaging). Never describe chat as end-to-end encrypted unless cryptographic E2EE is actually implemented and audited.

## Workflow & Verification

1. Create a feature branch from `main` (e.g. `feat/your-feature` or `fix/your-bug`).
2. Write unit and/or integration tests alongside your changes.
3. If you added or changed routes, services, Prisma schemas, events, or feature flags, refresh generated indexes:

```bash
pnpm context:refresh
```

4. Run verification before opening a PR:

```bash
pnpm guards
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

5. Open a pull request against `main` using the PR template and summarize the exact checks you ran.

## License

By contributing to GenX, you agree that your contributions are governed by the project's proprietary [LICENSE](./LICENSE) (All Rights Reserved — Copyright (c) 2026 Abhijeet Singh Thakur).
