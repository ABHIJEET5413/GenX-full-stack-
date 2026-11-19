CREATE TABLE "Conversation" ("id" UUID PRIMARY KEY DEFAULT gen_random_uuid(), "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "ConversationMember" ("conversationId" UUID NOT NULL REFERENCES "Conversation"("id") ON DELETE CASCADE, "userId" UUID NOT NULL, "joinedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY ("conversationId", "userId"));
CREATE INDEX "ConversationMember_userId_joinedAt_idx" ON "ConversationMember" ("userId", "joinedAt");
CREATE TABLE "Message" ("id" UUID PRIMARY KEY DEFAULT gen_random_uuid(), "conversationId" UUID NOT NULL REFERENCES "Conversation"("id") ON DELETE CASCADE, "senderId" UUID NOT NULL, "body" TEXT NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "Message_conversationId_createdAt_id_idx" ON "Message" ("conversationId", "createdAt", "id");
CREATE TABLE "MessageOperation" ("id" UUID PRIMARY KEY DEFAULT gen_random_uuid(), "senderId" UUID NOT NULL, "idempotencyKey" UUID NOT NULL, "messageId" UUID NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE ("senderId", "idempotencyKey"));
CREATE TABLE "ConversationOperation" ("id" UUID PRIMARY KEY DEFAULT gen_random_uuid(), "creatorId" UUID NOT NULL, "idempotencyKey" UUID NOT NULL, "conversationId" UUID NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE ("creatorId", "idempotencyKey"));
CREATE TABLE "OutboxEvent" ("id" UUID PRIMARY KEY DEFAULT gen_random_uuid(), "topic" TEXT NOT NULL, "aggregateId" TEXT NOT NULL, "payload" JSONB NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, "publishedAt" TIMESTAMPTZ);
CREATE INDEX "OutboxEvent_publishedAt_createdAt_idx" ON "OutboxEvent" ("publishedAt", "createdAt");
