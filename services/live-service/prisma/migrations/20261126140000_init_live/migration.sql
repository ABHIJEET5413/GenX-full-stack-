CREATE TABLE IF NOT EXISTS "LiveStream" (
  "id" UUID NOT NULL PRIMARY KEY,
  "hostId" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'LIVE',
  "livekitRoomName" TEXT NOT NULL,
  "replayUrl" TEXT,
  "viewerCount" INTEGER NOT NULL DEFAULT 0,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "LiveStream_status_startedAt_id_idx" ON "LiveStream"("status", "startedAt", "id");
CREATE INDEX IF NOT EXISTS "LiveStream_hostId_startedAt_id_idx" ON "LiveStream"("hostId", "startedAt", "id");

CREATE TABLE IF NOT EXISTS "LiveChatMessage" (
  "id" UUID NOT NULL PRIMARY KEY,
  "streamId" UUID NOT NULL REFERENCES "LiveStream"("id") ON DELETE CASCADE,
  "senderId" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "LiveChatMessage_senderId_idempotencyKey_key" ON "LiveChatMessage"("senderId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "LiveChatMessage_streamId_createdAt_id_idx" ON "LiveChatMessage"("streamId", "createdAt", "id");

CREATE TABLE IF NOT EXISTS "LiveOperation" (
  "id" UUID NOT NULL PRIMARY KEY,
  "userId" UUID NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "streamId" UUID NOT NULL,
  "action" VARCHAR(24) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "LiveOperation_userId_idempotencyKey_key" ON "LiveOperation"("userId", "idempotencyKey");

CREATE TABLE IF NOT EXISTS "OutboxEvent" (
  "id" UUID NOT NULL PRIMARY KEY,
  "topic" TEXT NOT NULL,
  "aggregateId" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "publishedAt" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "OutboxEvent_publishedAt_createdAt_idx" ON "OutboxEvent"("publishedAt", "createdAt");
