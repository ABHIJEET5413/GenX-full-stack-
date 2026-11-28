ALTER TABLE "Session"
  ADD COLUMN IF NOT EXISTS "lastActiveAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS "userAgent" TEXT,
  ADD COLUMN IF NOT EXISTS "ip" TEXT;

UPDATE "Session"
SET "lastActiveAt" = COALESCE("lastActiveAt", "createdAt");

UPDATE "Session" s
SET "expiresAt" = GREATEST(s."expiresAt", NOW() + INTERVAL '7 days')
FROM "User" u
WHERE u.id = s."userId"
  AND u."accountType" = 'NORMAL'
  AND s."revokedAt" IS NULL;

CREATE INDEX IF NOT EXISTS "Session_userId_revokedAt_lastActiveAt_idx"
  ON "Session"("userId", "revokedAt", "lastActiveAt");

CREATE INDEX IF NOT EXISTS "Session_revokedAt_expiresAt_idx"
  ON "Session"("revokedAt", "expiresAt");
