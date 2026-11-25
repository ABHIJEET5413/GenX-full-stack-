-- Additive migration: attachments, link previews, message forwarding, and message stars
ALTER TABLE "Message"
    ADD COLUMN "attachmentMediaId" UUID,
    ADD COLUMN "attachmentType" VARCHAR(24),
    ADD COLUMN "linkPreviewUrl" TEXT,
    ADD COLUMN "linkPreviewTitle" TEXT,
    ADD COLUMN "linkPreviewDescription" TEXT,
    ADD COLUMN "forwardedFromMessageId" UUID;

CREATE INDEX "Message_forwardedFromMessageId_createdAt_id_idx"
    ON "Message"("forwardedFromMessageId", "createdAt", "id");

ALTER TABLE "Message"
    ADD CONSTRAINT "Message_forwardedFromMessageId_fkey"
    FOREIGN KEY ("forwardedFromMessageId") REFERENCES "Message"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "MessageStar" (
    "messageId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "starredAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessageStar_pkey" PRIMARY KEY ("messageId", "userId"),
    CONSTRAINT "MessageStar_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "MessageStar_userId_starredAt_messageId_idx"
    ON "MessageStar"("userId", "starredAt", "messageId");

CREATE TABLE "MessageStarOperation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MessageStarOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessageStarOperation_userId_idempotencyKey_key"
    ON "MessageStarOperation"("userId", "idempotencyKey");

-- Reversible rollback (manual down migration):
-- DROP TABLE IF EXISTS "MessageStarOperation";
-- DROP TABLE IF EXISTS "MessageStar";
-- ALTER TABLE "Message" DROP CONSTRAINT IF EXISTS "Message_forwardedFromMessageId_fkey";
-- DROP INDEX IF EXISTS "Message_forwardedFromMessageId_createdAt_id_idx";
-- ALTER TABLE "Message"
--     DROP COLUMN IF EXISTS "forwardedFromMessageId",
--     DROP COLUMN IF EXISTS "linkPreviewDescription",
--     DROP COLUMN IF EXISTS "linkPreviewTitle",
--     DROP COLUMN IF EXISTS "linkPreviewUrl",
--     DROP COLUMN IF EXISTS "attachmentType",
--     DROP COLUMN IF EXISTS "attachmentMediaId";
