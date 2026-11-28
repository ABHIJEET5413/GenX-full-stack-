ALTER TABLE "Notification"
  ADD COLUMN IF NOT EXISTS "targetType" VARCHAR(24),
  ADD COLUMN IF NOT EXISTS "targetPostId" UUID,
  ADD COLUMN IF NOT EXISTS "targetCommentId" UUID,
  ADD COLUMN IF NOT EXISTS "previewText" VARCHAR(160),
  ADD COLUMN IF NOT EXISTS "actorIds" JSONB,
  ADD COLUMN IF NOT EXISTS "followRequestId" UUID;

CREATE INDEX IF NOT EXISTS "Notification_recipientId_readAt_idx"
  ON "Notification"("recipientId", "readAt");

CREATE INDEX IF NOT EXISTS "Notification_recipientId_createdAt_idx"
  ON "Notification"("recipientId", "latestEventAt" DESC);

CREATE TABLE IF NOT EXISTS "NotificationPreference" (
  "userId" UUID NOT NULL,
  "likes" BOOLEAN NOT NULL DEFAULT TRUE,
  "comments" BOOLEAN NOT NULL DEFAULT TRUE,
  "follows" BOOLEAN NOT NULL DEFAULT TRUE,
  "messages" BOOLEAN NOT NULL DEFAULT TRUE,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "NotificationPreference_pkey" PRIMARY KEY ("userId")
);
