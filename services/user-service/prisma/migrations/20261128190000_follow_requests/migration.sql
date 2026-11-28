CREATE TABLE IF NOT EXISTS "FollowRequest" (
  "id" UUID NOT NULL,
  "requesterId" UUID NOT NULL,
  "targetId" UUID NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'PENDING',
  "declinedAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "FollowRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "FollowRequest_requesterId_targetId_key"
  ON "FollowRequest"("requesterId", "targetId");

CREATE INDEX IF NOT EXISTS "FollowRequest_targetId_status_createdAt_idx"
  ON "FollowRequest"("targetId", "status", "createdAt");

INSERT INTO "FollowRequest" ("id", "requesterId", "targetId", "status", "createdAt", "updatedAt")
SELECT
  (md5("sourceUserId"::text || ':' || "targetUserId"::text))::uuid,
  "sourceUserId",
  "targetUserId",
  'PENDING',
  "createdAt",
  "createdAt"
FROM "Relationship"
WHERE "status" = 'PENDING'
ON CONFLICT ("requesterId", "targetId") DO NOTHING;
