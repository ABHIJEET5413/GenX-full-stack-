# Phase 11 — trust, safety and data rights

Prerequisite: all user-visible core mutations.

1. Add reporting, review queue, appeals, blocks and audit logs.
2. Add privacy center, data export saga and account-deletion saga.
3. Add admin service RBAC/ABAC and moderation policy enforcement.
4. Add age-gate and teen defaults end-to-end.

Exit: export/delete drills pass and reporting/blocking flows are available before release candidate.

Status: CODE COMPLETE — `services/trust-admin-service` (port 3013: reporting, appeals, immutable audit logs, age-gate `13+` & `<18` teen protection defaults, data export & account deletion sagas, and RBAC/ABAC adjudication), Gateway (`src/routes/trust.ts`), and Web (`/privacy`) verified locally. Live Docker Postgres runtime check marked `UNVERIFIED-ENV`.
