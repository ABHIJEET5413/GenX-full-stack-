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

---

## 2. Play World — `game-service` (`20261130120000_play_world_runs_presence_rooms`)

Adds additive tables `"PlayRunSession"`, `"PlayWeeklyStanding"`, `"PlayRoom"`, and `"PlayInvite"` in the `games` schema (`GAME_DATABASE_URL`) for Neon Rail Rush run tracking, ISO-week weekly leaderboards, couple rooms, follower invites, and matchmaking.

- **Migration file:** [migration.sql](file:///c:/Users/abhij/OneDrive/Desktop/major%20project/GENx/services/game-service/prisma/migrations/20261130120000_play_world_runs_presence_rooms/migration.sql)

### Apply Command (Run Manually in Production Maintenance Window)

```bash
corepack pnpm --filter @genx/game-service exec prisma migrate deploy
```

### Reversible Rollback SQL

```sql
DROP TABLE IF EXISTS "PlayInvite";
DROP TABLE IF EXISTS "PlayRoom";
DROP TABLE IF EXISTS "PlayWeeklyStanding";
DROP TABLE IF EXISTS "PlayRunSession";
```

*(If reverting the Prisma migration history record after dropping tables, remove row `20261130120000_play_world_runs_presence_rooms` from `"_prisma_migrations"`.)*

---

## 3. Play Hub Scale Index — `game-service` (`20261130180000_play_leaderboard_scale_idx`)

Adds a descending composite covering index `"PlayWeeklyStanding_weekKey_gameKey_bestScore_desc_idx"` on `("weekKey", "gameKey", "bestScore" DESC, "userId" ASC)` so keyset-paginated leaderboard queries and rank calculations stay fast at 100,000+ simultaneous players.

- **Migration file:** [migration.sql](file:///c:/Users/abhij/OneDrive/Desktop/major%20project/GENx/services/game-service/prisma/migrations/20261130180000_play_leaderboard_scale_idx/migration.sql)

### Apply Command (Run Manually in Production Maintenance Window)

```bash
corepack pnpm --filter @genx/game-service exec prisma migrate deploy
```

### Reversible Rollback SQL

```sql
DROP INDEX IF EXISTS "PlayWeeklyStanding_weekKey_gameKey_bestScore_desc_idx";
```

*(If reverting the Prisma migration history record after dropping the index, remove row `20261130180000_play_leaderboard_scale_idx` from `"_prisma_migrations"`.)*
