CREATE TABLE "BlindDateSession" (
    "id" UUID NOT NULL,
    "status" VARCHAR(24) NOT NULL DEFAULT 'CHATTING',
    "compatibilityScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlindDateSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BlindDateParticipant" (
    "sessionId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "revealed" BOOLEAN NOT NULL DEFAULT false,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlindDateParticipant_pkey" PRIMARY KEY ("sessionId","userId")
);

CREATE TABLE "BlindDateMessage" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "senderId" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlindDateMessage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MatchmakingOperation" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "sessionId" UUID,
    "action" VARCHAR(24) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MatchmakingOperation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OutboxEvent" (
    "id" UUID NOT NULL,
    "topic" VARCHAR(128) NOT NULL,
    "payload" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "BlindDateSession_status_createdAt_id_idx" ON "BlindDateSession"("status", "createdAt", "id");
CREATE INDEX "BlindDateParticipant_userId_sessionId_idx" ON "BlindDateParticipant"("userId", "sessionId");
CREATE INDEX "BlindDateMessage_sessionId_createdAt_id_idx" ON "BlindDateMessage"("sessionId", "createdAt", "id");
CREATE UNIQUE INDEX "MatchmakingOperation_userId_idempotencyKey_key" ON "MatchmakingOperation"("userId", "idempotencyKey");
CREATE INDEX "OutboxEvent_publishedAt_createdAt_id_idx" ON "OutboxEvent"("publishedAt", "createdAt", "id");

ALTER TABLE "BlindDateParticipant" ADD CONSTRAINT "BlindDateParticipant_sessionId_fkey"
    FOREIGN KEY ("sessionId") REFERENCES "BlindDateSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "BlindDateMessage" ADD CONSTRAINT "BlindDateMessage_sessionId_fkey"
    FOREIGN KEY ("sessionId") REFERENCES "BlindDateSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
