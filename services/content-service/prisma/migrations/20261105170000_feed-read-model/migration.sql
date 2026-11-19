CREATE TABLE "FeedItem" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "viewerId" UUID NOT NULL,
  "postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE,
  "authorId" UUID NOT NULL,
  "publishedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id"),
  UNIQUE ("viewerId", "postId")
);
CREATE INDEX "FeedItem_viewerId_publishedAt_postId_idx" ON "FeedItem" ("viewerId", "publishedAt", "postId");
