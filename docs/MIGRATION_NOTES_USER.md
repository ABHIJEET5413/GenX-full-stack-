# User service migration notes

## Initial profile and relationship schema

`20261104130000_init` creates profile, relationship, block and outbox tables owned by user-service. The migration is additive. Rollback order before production data exists: `OutboxEvent`, `Block`, `Relationship`, `Profile`. Apply only with `prisma migrate deploy`; never use `prisma db push`.
