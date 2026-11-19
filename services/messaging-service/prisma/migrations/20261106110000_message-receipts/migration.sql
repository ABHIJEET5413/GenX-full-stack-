CREATE TABLE "MessageReceipt" (
    "messageId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "deliveredAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),
    CONSTRAINT "MessageReceipt_pkey" PRIMARY KEY ("messageId", "userId"),
    CONSTRAINT "MessageReceipt_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "MessageReceipt_userId_readAt_idx" ON "MessageReceipt"("userId", "readAt");

CREATE TABLE "MessageReceiptOperation" (
    "id" UUID NOT NULL,
    "readerId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessageReceiptOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessageReceiptOperation_readerId_idempotencyKey_key" ON "MessageReceiptOperation"("readerId", "idempotencyKey");
