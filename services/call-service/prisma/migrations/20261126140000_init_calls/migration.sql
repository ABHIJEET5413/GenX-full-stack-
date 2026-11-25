CREATE TABLE IF NOT EXISTS "CallSession" (
  "id" UUID NOT NULL PRIMARY KEY,
  "initiatorId" UUID NOT NULL,
  "conversationId" UUID,
  "mode" VARCHAR(16) NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'INITIATED',
  "livekitRoomName" TEXT,
  "startedAt" TIMESTAMP(3),
  "endedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CallSession_initiatorId_createdAt_id_idx" ON "CallSession"("initiatorId", "createdAt", "id");
CREATE INDEX IF NOT EXISTS "CallSession_createdAt_id_idx" ON "CallSession"("createdAt", "id");

CREATE TABLE IF NOT EXISTS "CallParticipant" (
  "callId" UUID NOT NULL REFERENCES "CallSession"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL,
  "state" VARCHAR(16) NOT NULL DEFAULT 'INVITED',
  "joinedAt" TIMESTAMP(3),
  "leftAt" TIMESTAMP(3),
  PRIMARY KEY ("callId", "userId")
);
CREATE INDEX IF NOT EXISTS "CallParticipant_userId_callId_idx" ON "CallParticipant"("userId", "callId");

CREATE TABLE IF NOT EXISTS "CallSignal" (
  "id" UUID NOT NULL PRIMARY KEY,
  "callId" UUID NOT NULL REFERENCES "CallSession"("id") ON DELETE CASCADE,
  "senderId" UUID NOT NULL,
  "kind" VARCHAR(24) NOT NULL,
  "payload" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CallSignal_callId_createdAt_id_idx" ON "CallSignal"("callId", "createdAt", "id");

CREATE TABLE IF NOT EXISTS "CallOperation" (
  "id" UUID NOT NULL PRIMARY KEY,
  "userId" UUID NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "callId" UUID NOT NULL,
  "action" VARCHAR(24) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "CallOperation_userId_idempotencyKey_key" ON "CallOperation"("userId", "idempotencyKey");

CREATE TABLE IF NOT EXISTS "OutboxEvent" (
  "id" UUID NOT NULL PRIMARY KEY,
  "topic" TEXT NOT NULL,
  "aggregateId" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "publishedAt" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "OutboxEvent_publishedAt_createdAt_idx" ON "OutboxEvent"("publishedAt", "createdAt");
