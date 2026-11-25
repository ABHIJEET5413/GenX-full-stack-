CREATE TABLE IF NOT EXISTS "SearchDocument" (
  "id" UUID NOT NULL PRIMARY KEY,
  "entityId" TEXT NOT NULL,
  "type" VARCHAR(16) NOT NULL,
  "title" TEXT NOT NULL,
  "subtitle" TEXT,
  "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS "SearchDocument_type_entityId_key" ON "SearchDocument"("type", "entityId");
CREATE INDEX IF NOT EXISTS "SearchDocument_type_score_id_idx" ON "SearchDocument"("type", "score", "id");

CREATE TABLE IF NOT EXISTS "SearchEventOperation" (
  "eventId" UUID NOT NULL PRIMARY KEY,
  "lagMs" INTEGER NOT NULL DEFAULT 0,
  "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
