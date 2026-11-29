# Production Migration Notes

> **Safety Rule:** Local `.env` points at production Neon PostgreSQL. All schema migrations are additive and MUST be applied manually by the operator against the target database, never by automated local scripts.

## 1. Phase 3.1 — `content-service` (`20261129230000_post_settings_and_upload_meta`)

Adds `hideLikeCount` and `commentsDisabled` flags on `"Post"` plus Upload Studio metadata (`aspectRatio`, `filterName`, `coverFrameMs`, `trimStartMs`, `trimEndMs`, `taggedUsers`) on `"PostMedia"`.

- **Migration file:** [migration.sql](file:///c:/Users/abhij/OneDrive/Desktop/major%20project/GENx/services/content-service/prisma/migrations/20261129230000_post_settings_and_upload_meta/migration.sql)

### Apply Command (Run Manually in Production Maintenance Window)

```bash
corepack pnpm --filter @genx/content-service exec prisma migrate deploy
```

### Verification Query

```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name IN ('Post', 'PostMedia')
  AND column_name IN (
    'hideLikeCount', 'commentsDisabled',
    'aspectRatio', 'filterName', 'coverFrameMs', 'trimStartMs', 'trimEndMs', 'taggedUsers'
  );
```

### Reversible Rollback SQL

```sql
ALTER TABLE "Post"
  DROP COLUMN IF EXISTS "hideLikeCount",
  DROP COLUMN IF EXISTS "commentsDisabled";

ALTER TABLE "PostMedia"
  DROP COLUMN IF EXISTS "aspectRatio",
  DROP COLUMN IF EXISTS "filterName",
  DROP COLUMN IF EXISTS "coverFrameMs",
  DROP COLUMN IF EXISTS "trimStartMs",
  DROP COLUMN IF EXISTS "trimEndMs",
  DROP COLUMN IF EXISTS "taggedUsers";
```

*(If reverting the Prisma migration history record after rolling back columns, remove row `20261129230000_post_settings_and_upload_meta` from `"_prisma_migrations"`.)*
