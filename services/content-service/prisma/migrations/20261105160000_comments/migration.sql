CREATE TABLE "Comment" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE,
  "authorId" UUID NOT NULL,
  "parentCommentId" UUID REFERENCES "Comment"("id") ON DELETE CASCADE,
  "idempotencyKey" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id"),
  UNIQUE ("authorId", "idempotencyKey")
);
CREATE INDEX "Comment_postId_parentCommentId_createdAt_id_idx" ON "Comment" ("postId", "parentCommentId", "createdAt", "id");
