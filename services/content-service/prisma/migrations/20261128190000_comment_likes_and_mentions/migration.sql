CREATE TABLE IF NOT EXISTS "CommentLike" (
  "commentId" UUID NOT NULL REFERENCES "Comment"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "CommentLike_pkey" PRIMARY KEY ("commentId", "userId")
);

CREATE INDEX IF NOT EXISTS "CommentLike_userId_createdAt_idx"
  ON "CommentLike"("userId", "createdAt");

CREATE TABLE IF NOT EXISTS "CommentMention" (
  "commentId" UUID NOT NULL REFERENCES "Comment"("id") ON DELETE CASCADE,
  "username" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "CommentMention_pkey" PRIMARY KEY ("commentId", "username")
);

CREATE INDEX IF NOT EXISTS "CommentMention_username_commentId_idx"
  ON "CommentMention"("username", "commentId");
