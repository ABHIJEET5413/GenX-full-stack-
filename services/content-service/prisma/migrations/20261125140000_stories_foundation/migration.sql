CREATE TABLE "Story" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "authorId" UUID NOT NULL,
    "audience" VARCHAR(16) NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMPTZ,
    CONSTRAINT "Story_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Story_authorId_expiresAt_id_idx" ON "Story"("authorId", "expiresAt", "id");
CREATE INDEX "Story_expiresAt_id_idx" ON "Story"("expiresAt", "id");
CREATE TABLE "StoryMedia" (
    "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
    "mediaId" UUID NOT NULL REFERENCES "MediaAsset"("id") ON DELETE RESTRICT,
    "ordinal" INTEGER NOT NULL,
    PRIMARY KEY ("storyId", "mediaId"), UNIQUE ("storyId", "ordinal")
);
CREATE TABLE "StoryView" (
    "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
    "viewerId" UUID NOT NULL,
    "viewedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("storyId", "viewerId")
);
CREATE INDEX "StoryView_viewerId_viewedAt_idx" ON "StoryView"("viewerId", "viewedAt");
CREATE TABLE "StoryAudienceMember" (
    "storyId" UUID NOT NULL REFERENCES "Story"("id") ON DELETE CASCADE,
    "userId" UUID NOT NULL,
    PRIMARY KEY ("storyId", "userId")
);
CREATE INDEX "StoryAudienceMember_userId_storyId_idx" ON "StoryAudienceMember"("userId", "storyId");
CREATE TABLE "StoryOperation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(), "authorId" UUID NOT NULL, "idempotencyKey" UUID NOT NULL,
    "storyId" UUID NOT NULL, "action" VARCHAR(32) NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("id"), UNIQUE ("authorId", "idempotencyKey")
);
