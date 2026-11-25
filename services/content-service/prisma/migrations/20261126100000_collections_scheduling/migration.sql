-- AlterTable Post: add scheduledAt and scheduling index
ALTER TABLE "Post" ADD COLUMN IF NOT EXISTS "scheduledAt" TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS "Post_status_scheduledAt_idx" ON "Post" ("status", "scheduledAt");

-- CreateTable Collection
CREATE TABLE IF NOT EXISTS "Collection" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ownerId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "isPrivate" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Collection_ownerId_createdAt_id_idx" ON "Collection" ("ownerId", "createdAt", "id");

-- CreateTable CollectionItem
CREATE TABLE IF NOT EXISTS "CollectionItem" (
    "collectionId" UUID NOT NULL REFERENCES "Collection"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "addedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CollectionItem_pkey" PRIMARY KEY ("collectionId", "postId")
);
CREATE INDEX IF NOT EXISTS "CollectionItem_collectionId_addedAt_postId_idx" ON "CollectionItem" ("collectionId", "addedAt", "postId");

-- CreateTable CollectionOperation
CREATE TABLE IF NOT EXISTS "CollectionOperation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ownerId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "collectionId" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CollectionOperation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "CollectionOperation_ownerId_idempotencyKey_key" ON "CollectionOperation" ("ownerId", "idempotencyKey");

-- Reversible rollback:
-- DROP TABLE IF EXISTS "CollectionOperation";
-- DROP TABLE IF EXISTS "CollectionItem";
-- DROP TABLE IF EXISTS "Collection";
-- DROP INDEX IF EXISTS "Post_status_scheduledAt_idx";
-- ALTER TABLE "Post" DROP COLUMN IF EXISTS "scheduledAt";
