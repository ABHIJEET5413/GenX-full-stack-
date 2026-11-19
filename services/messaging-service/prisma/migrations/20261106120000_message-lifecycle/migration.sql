ALTER TABLE "Message" ALTER COLUMN "body" DROP NOT NULL;
ALTER TABLE "Message" ADD COLUMN "editedAt" TIMESTAMP(3), ADD COLUMN "unsentAt" TIMESTAMP(3);

CREATE TABLE "MessageEditOperation" (
    "id" UUID NOT NULL,
    "editorId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessageEditOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessageEditOperation_editorId_idempotencyKey_key" ON "MessageEditOperation"("editorId", "idempotencyKey");

CREATE TABLE "MessageUnsendOperation" (
    "id" UUID NOT NULL,
    "senderId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessageUnsendOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessageUnsendOperation_senderId_idempotencyKey_key" ON "MessageUnsendOperation"("senderId", "idempotencyKey");
