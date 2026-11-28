CREATE TABLE IF NOT EXISTS "FollowRequestAttempt" (
  "id" UUID NOT NULL,
  "requesterId" UUID NOT NULL,
  "targetId" UUID NOT NULL,
  "action" VARCHAR(16) NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "FollowRequestAttempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "FollowRequestAttempt_requesterId_createdAt_idx"
  ON "FollowRequestAttempt"("requesterId", "createdAt");

CREATE INDEX IF NOT EXISTS "FollowRequestAttempt_requesterId_targetId_action_createdAt_idx"
  ON "FollowRequestAttempt"("requesterId", "targetId", "action", "createdAt");

-- Safely backfill missing Profile rows for existing NORMAL/ACTIVE users without altering any existing Relationship rows.
DO $$
BEGIN
  IF to_regclass('auth."User"') IS NOT NULL THEN
    IF to_regclass('trust."PrivacySettings"') IS NOT NULL THEN
      INSERT INTO "Profile" (
        "userId",
        "displayName",
        "isPrivate",
        "createdAt",
        "updatedAt"
      )
      SELECT
        u."id",
        COALESCE(NULLIF(BTRIM(u."name"), ''), NULLIF(BTRIM(u."username"), ''), 'GenX User'),
        COALESCE(ps."privateAccount", false),
        NOW(),
        NOW()
      FROM auth."User" u
      LEFT JOIN trust."PrivacySettings" ps ON ps."userId" = u."id"
      WHERE u."accountType" = 'NORMAL'
        AND u."status" = 'ACTIVE'
      ON CONFLICT ("userId") DO NOTHING;
    ELSE
      INSERT INTO "Profile" (
        "userId",
        "displayName",
        "isPrivate",
        "createdAt",
        "updatedAt"
      )
      SELECT
        u."id",
        COALESCE(NULLIF(BTRIM(u."name"), ''), NULLIF(BTRIM(u."username"), ''), 'GenX User'),
        false,
        NOW(),
        NOW()
      FROM auth."User" u
      WHERE u."accountType" = 'NORMAL'
        AND u."status" = 'ACTIVE'
      ON CONFLICT ("userId") DO NOTHING;
    END IF;
  END IF;
END $$;
