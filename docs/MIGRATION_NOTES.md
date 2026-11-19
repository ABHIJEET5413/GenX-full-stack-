# Migration notes

## Auth initial schema

The `20261104100000_init` migration creates identity-owned users, password credentials, sessions and an outbox. It is an additive baseline. Rollback: drop `OutboxEvent`, `Session`, `PasswordCredential`, then `User` only before production data exists. Apply with `prisma migrate deploy`; never use `prisma db push`.
