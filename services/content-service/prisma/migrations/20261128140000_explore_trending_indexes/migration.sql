DO $$
BEGIN
  IF to_regclass('content."Post"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "Post_kind_status_createdAt_id_idx"
      ON content."Post" ("kind", "status", "createdAt", "id");
  ELSIF to_regclass('public."Post"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "Post_kind_status_createdAt_id_idx"
      ON public."Post" ("kind", "status", "createdAt", "id");
  END IF;

  IF to_regclass('content."Comment"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "Comment_postId_idx"
      ON content."Comment" ("postId");
  ELSIF to_regclass('public."Comment"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "Comment_postId_idx"
      ON public."Comment" ("postId");
  END IF;

  IF to_regclass('content."PostSave"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "PostSave_postId_idx"
      ON content."PostSave" ("postId");
  ELSIF to_regclass('public."PostSave"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "PostSave_postId_idx"
      ON public."PostSave" ("postId");
  END IF;
END $$;
