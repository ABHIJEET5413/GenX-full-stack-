CREATE TABLE "PostLike" ("postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE, "userId" UUID NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY ("postId", "userId"));
CREATE INDEX "PostLike_userId_createdAt_idx" ON "PostLike" ("userId", "createdAt");
CREATE TABLE "PostSave" ("postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE, "userId" UUID NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY ("postId", "userId"));
CREATE INDEX "PostSave_userId_createdAt_idx" ON "PostSave" ("userId", "createdAt");
