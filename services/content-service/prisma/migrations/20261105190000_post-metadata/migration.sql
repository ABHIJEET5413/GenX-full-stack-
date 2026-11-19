CREATE TABLE "PostTag" (
  "postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE,
  "tag" TEXT NOT NULL,
  PRIMARY KEY ("postId", "tag")
);
CREATE INDEX "PostTag_tag_postId_idx" ON "PostTag" ("tag", "postId");
