ALTER TABLE "ConversationMember" ADD COLUMN "mutedAt" TIMESTAMP(3), ADD COLUMN "archivedAt" TIMESTAMP(3);

CREATE TABLE "ConversationPreferenceOperation" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "action" VARCHAR(16) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ConversationPreferenceOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ConversationPreferenceOperation_userId_idempotencyKey_key" ON "ConversationPreferenceOperation"("userId", "idempotencyKey");
