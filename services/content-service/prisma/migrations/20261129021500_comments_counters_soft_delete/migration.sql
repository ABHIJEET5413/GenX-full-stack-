ALTER TABLE "Post"
  ADD COLUMN IF NOT EXISTS "commentCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "likeCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "shareCount" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Comment"
  ADD COLUMN IF NOT EXISTS "likeCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS "Comment_postId_parentCommentId_deletedAt_createdAt_id_idx"
  ON "Comment"("postId", "parentCommentId", "deletedAt", "createdAt", "id");

UPDATE "Comment" c
SET "likeCount" = COALESCE((
  SELECT COUNT(*)::int FROM "CommentLike" cl WHERE cl."commentId" = c."id"
), 0);

UPDATE "Post" p
SET "likeCount" = COALESCE((
      SELECT COUNT(*)::int FROM "PostLike" pl WHERE pl."postId" = p."id"
    ), 0),
    "commentCount" = COALESCE((
      SELECT COUNT(*)::int FROM "Comment" c WHERE c."postId" = p."id" AND c."deletedAt" IS NULL
    ), 0);
