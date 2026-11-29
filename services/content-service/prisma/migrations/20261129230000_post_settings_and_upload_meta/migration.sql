-- Additive migration: post settings (hideLikeCount, commentsDisabled) and upload media metadata
ALTER TABLE "Post"
  ADD COLUMN IF NOT EXISTS "hideLikeCount" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "commentsDisabled" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "PostMedia"
  ADD COLUMN IF NOT EXISTS "aspectRatio" VARCHAR(16),
  ADD COLUMN IF NOT EXISTS "filterName" VARCHAR(32),
  ADD COLUMN IF NOT EXISTS "coverFrameMs" INTEGER,
  ADD COLUMN IF NOT EXISTS "trimStartMs" INTEGER,
  ADD COLUMN IF NOT EXISTS "trimEndMs" INTEGER,
  ADD COLUMN IF NOT EXISTS "taggedUsers" JSONB;
