ALTER TABLE "Profile"
  ADD COLUMN IF NOT EXISTS "website" TEXT,
  ADD COLUMN IF NOT EXISTS "avatarSmallObjectKey" TEXT,
  ADD COLUMN IF NOT EXISTS "avatarVersion" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS "Relationship_sourceUserId_status_idx"
  ON "Relationship"("sourceUserId", "status");

CREATE INDEX IF NOT EXISTS "Relationship_targetUserId_status_idx"
  ON "Relationship"("targetUserId", "status");
