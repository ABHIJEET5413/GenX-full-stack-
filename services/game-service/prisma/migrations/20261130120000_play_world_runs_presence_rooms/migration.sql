-- Additive migration: Play World run sessions, weekly standings, rooms & follower invites
CREATE TABLE IF NOT EXISTS "PlayRunSession" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "gameKey" VARCHAR(32) NOT NULL,
  "weekKey" VARCHAR(12) NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
  "score" INTEGER NOT NULL DEFAULT 0,
  "coins" INTEGER NOT NULL DEFAULT 0,
  "distance" INTEGER NOT NULL DEFAULT 0,
  "maxMultiplier" INTEGER NOT NULL DEFAULT 1,
  "durationMs" INTEGER NOT NULL DEFAULT 0,
  "idempotencyKey" UUID,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finishedAt" TIMESTAMP(3),
  CONSTRAINT "PlayRunSession_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PlayRunSession_userId_idempotencyKey_key"
  ON "PlayRunSession" ("userId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "PlayRunSession_weekKey_gameKey_score_id_idx"
  ON "PlayRunSession" ("weekKey", "gameKey", "score", "id");
CREATE INDEX IF NOT EXISTS "PlayRunSession_userId_startedAt_idx"
  ON "PlayRunSession" ("userId", "startedAt");

CREATE TABLE IF NOT EXISTS "PlayWeeklyStanding" (
  "weekKey" VARCHAR(12) NOT NULL,
  "gameKey" VARCHAR(32) NOT NULL,
  "userId" UUID NOT NULL,
  "bestScore" INTEGER NOT NULL DEFAULT 0,
  "totalScore" INTEGER NOT NULL DEFAULT 0,
  "totalCoins" INTEGER NOT NULL DEFAULT 0,
  "runsCount" INTEGER NOT NULL DEFAULT 0,
  "username" VARCHAR(40),
  "displayName" VARCHAR(80),
  "avatarUrl" VARCHAR(512),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PlayWeeklyStanding_pkey" PRIMARY KEY ("weekKey", "gameKey", "userId")
);

CREATE INDEX IF NOT EXISTS "PlayWeeklyStanding_weekKey_gameKey_bestScore_userId_idx"
  ON "PlayWeeklyStanding" ("weekKey", "gameKey", "bestScore", "userId");

CREATE TABLE IF NOT EXISTS "PlayRoom" (
  "id" UUID NOT NULL,
  "code" VARCHAR(12) NOT NULL,
  "realm" VARCHAR(24) NOT NULL,
  "gameKey" VARCHAR(32) NOT NULL,
  "hostUserId" UUID NOT NULL,
  "guestUserId" UUID,
  "status" VARCHAR(16) NOT NULL DEFAULT 'WAITING',
  "state" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PlayRoom_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PlayRoom_code_key" ON "PlayRoom" ("code");
CREATE INDEX IF NOT EXISTS "PlayRoom_realm_gameKey_status_idx" ON "PlayRoom" ("realm", "gameKey", "status");

CREATE TABLE IF NOT EXISTS "PlayInvite" (
  "id" UUID NOT NULL,
  "roomId" UUID NOT NULL,
  "fromUserId" UUID NOT NULL,
  "fromUsername" VARCHAR(40),
  "toUserId" UUID NOT NULL,
  "realm" VARCHAR(24) NOT NULL,
  "gameKey" VARCHAR(32) NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PlayInvite_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PlayInvite_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "PlayRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "PlayInvite_toUserId_status_createdAt_idx"
  ON "PlayInvite" ("toUserId", "status", "createdAt");
