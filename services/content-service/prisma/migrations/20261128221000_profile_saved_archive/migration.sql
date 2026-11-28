ALTER TABLE "Post"
  ADD COLUMN IF NOT EXISTS "archivedAt" TIMESTAMPTZ;

UPDATE "Post"
SET "archivedAt" = COALESCE("archivedAt", "updatedAt")
WHERE "status" = 'ARCHIVED' AND "archivedAt" IS NULL;

CREATE INDEX IF NOT EXISTS "Post_authorId_status_kind_createdAt_id_idx"
  ON "Post"("authorId", "status", "kind", "createdAt", "id");

CREATE INDEX IF NOT EXISTS "PostSave_userId_createdAt_postId_idx"
  ON "PostSave"("userId", "createdAt", "postId");
