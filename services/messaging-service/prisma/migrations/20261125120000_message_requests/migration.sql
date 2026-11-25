CREATE TABLE "MessageRequest" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "conversationId" UUID NOT NULL,
    "requesterId" UUID NOT NULL,
    "recipientId" UUID NOT NULL,
    "status" VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respondedAt" TIMESTAMPTZ,
    CONSTRAINT "MessageRequest_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "MessageRequest_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE
);

CREATE UNIQUE INDEX "MessageRequest_conversationId_key" ON "MessageRequest"("conversationId");
CREATE INDEX "MessageRequest_recipientId_status_createdAt_id_idx" ON "MessageRequest"("recipientId", "status", "createdAt", "id");
CREATE INDEX "MessageRequest_requesterId_createdAt_idx" ON "MessageRequest"("requesterId", "createdAt");

CREATE TABLE "MessageRequestOperation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "requestId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessageRequestOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessageRequestOperation_userId_idempotencyKey_key" ON "MessageRequestOperation"("userId", "idempotencyKey");
