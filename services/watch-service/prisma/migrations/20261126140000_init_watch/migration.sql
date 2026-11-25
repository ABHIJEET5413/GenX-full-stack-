CREATE TABLE IF NOT EXISTS "WatchParty" (
  "id" UUID NOT NULL PRIMARY KEY,
  "hostId" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "sourceType" VARCHAR(16) NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'PAUSED',
  "positionMs" INTEGER NOT NULL DEFAULT 0,
  "playbackRate" DOUBLE PRECISION NOT NULL DEFAULT 1,
  "serverTimestampMs" BIGINT NOT NULL,
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "WatchParty_createdAt_id_idx" ON "WatchParty"("createdAt", "id");

CREATE TABLE IF NOT EXISTS "WatchPartyMember" (
  "partyId" UUID NOT NULL REFERENCES "WatchParty"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("partyId", "userId")
);
CREATE INDEX IF NOT EXISTS "WatchPartyMember_userId_joinedAt_idx" ON "WatchPartyMember"("userId", "joinedAt");

CREATE TABLE IF NOT EXISTS "WatchPartyChat" (
  "id" UUID NOT NULL PRIMARY KEY,
  "partyId" UUID NOT NULL REFERENCES "WatchParty"("id") ON DELETE CASCADE,
  "senderId" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "WatchPartyChat_senderId_idempotencyKey_key" ON "WatchPartyChat"("senderId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "WatchPartyChat_partyId_createdAt_id_idx" ON "WatchPartyChat"("partyId", "createdAt", "id");

CREATE TABLE IF NOT EXISTS "WatchOperation" (
  "id" UUID NOT NULL PRIMARY KEY,
  "userId" UUID NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "partyId" UUID NOT NULL,
  "action" VARCHAR(24) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "WatchOperation_userId_idempotencyKey_key" ON "WatchOperation"("userId", "idempotencyKey");

CREATE TABLE IF NOT EXISTS "OutboxEvent" (
  "id" UUID NOT NULL PRIMARY KEY,
  "topic" TEXT NOT NULL,
  "aggregateId" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "publishedAt" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "OutboxEvent_publishedAt_createdAt_idx" ON "OutboxEvent"("publishedAt", "createdAt");
