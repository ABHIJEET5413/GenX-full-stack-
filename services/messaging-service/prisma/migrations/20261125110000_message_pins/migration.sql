CREATE TABLE "MessagePin" (
    "messageId" UUID NOT NULL,
    "pinnedBy" UUID NOT NULL,
    "pinnedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessagePin_pkey" PRIMARY KEY ("messageId"),
    CONSTRAINT "MessagePin_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE
);

CREATE INDEX "MessagePin_pinnedBy_pinnedAt_idx" ON "MessagePin"("pinnedBy", "pinnedAt");

CREATE TABLE "MessagePinOperation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessagePinOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessagePinOperation_userId_idempotencyKey_key" ON "MessagePinOperation"("userId", "idempotencyKey");
