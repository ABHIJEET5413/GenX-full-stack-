-- Additive Phase 06 migration: Reels, Mentions, Story Interactions, Stickers, Highlights
ALTER TABLE "Post"
  ADD COLUMN IF NOT EXISTS "kind" VARCHAR(16) NOT NULL DEFAULT 'POST',
  ADD COLUMN IF NOT EXISTS "durationMs" INTEGER,
  ADD COLUMN IF NOT EXISTS "audioTrack" TEXT,
  ADD COLUMN IF NOT EXISTS "hlsManifestKey" TEXT;

CREATE INDEX IF NOT EXISTS "Post_kind_createdAt_id_idx" ON "Post"("kind", "createdAt", "id");

CREATE TABLE IF NOT EXISTS "PostMention" (
  "postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE,
  "username" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("postId", "username")
);
CREATE INDEX IF NOT EXISTS "PostMention_username_postId_idx" ON "PostMention"("username", "postId");

CREATE TABLE IF NOT EXISTS "StoryReaction" (
  "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL,
  "emoji" VARCHAR(16) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("storyId", "userId")
);
CREATE INDEX IF NOT EXISTS "StoryReaction_storyId_createdAt_idx" ON "StoryReaction"("storyId", "createdAt");

CREATE TABLE IF NOT EXISTS "StoryReply" (
  "id" UUID NOT NULL PRIMARY KEY,
  "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
  "senderId" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "StoryReply_senderId_idempotencyKey_key" ON "StoryReply"("senderId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "StoryReply_storyId_createdAt_id_idx" ON "StoryReply"("storyId", "createdAt", "id");

CREATE TABLE IF NOT EXISTS "StoryPoll" (
  "id" UUID NOT NULL PRIMARY KEY,
  "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
  "question" TEXT NOT NULL,
  "options" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "StoryPoll_storyId_createdAt_idx" ON "StoryPoll"("storyId", "createdAt");

CREATE TABLE IF NOT EXISTS "StoryPollVote" (
  "pollId" UUID NOT NULL REFERENCES "StoryPoll"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL,
  "optionIndex" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("pollId", "userId")
);

CREATE TABLE IF NOT EXISTS "StoryQuestion" (
  "id" UUID NOT NULL PRIMARY KEY,
  "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
  "prompt" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "StoryQuestion_storyId_createdAt_idx" ON "StoryQuestion"("storyId", "createdAt");

CREATE TABLE IF NOT EXISTS "StoryQuestionAnswer" (
  "id" UUID NOT NULL PRIMARY KEY,
  "questionId" UUID NOT NULL REFERENCES "StoryQuestion"("id") ON DELETE CASCADE,
  "responderId" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "StoryQuestionAnswer_responderId_idempotencyKey_key" ON "StoryQuestionAnswer"("responderId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "StoryQuestionAnswer_questionId_createdAt_idx" ON "StoryQuestionAnswer"("questionId", "createdAt");

CREATE TABLE IF NOT EXISTS "StoryHighlight" (
  "id" UUID NOT NULL PRIMARY KEY,
  "ownerId" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "coverMediaId" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "StoryHighlight_ownerId_createdAt_id_idx" ON "StoryHighlight"("ownerId", "createdAt", "id");

CREATE TABLE IF NOT EXISTS "StoryHighlightItem" (
  "highlightId" UUID NOT NULL REFERENCES "StoryHighlight"("id") ON DELETE CASCADE,
  "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
  "ordinal" INTEGER NOT NULL,
  "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("highlightId", "storyId")
);
CREATE UNIQUE INDEX IF NOT EXISTS "StoryHighlightItem_highlightId_ordinal_key" ON "StoryHighlightItem"("highlightId", "ordinal");
