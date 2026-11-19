CREATE TABLE "Post" ("id" UUID PRIMARY KEY, "authorId" UUID NOT NULL, "caption" TEXT, "location" TEXT, "status" TEXT NOT NULL DEFAULT 'PUBLISHED', "version" INTEGER NOT NULL DEFAULT 1, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "Post_authorId_createdAt_idx" ON "Post" ("authorId", "createdAt");
CREATE TABLE "MediaAsset" ("id" UUID PRIMARY KEY, "ownerId" UUID NOT NULL, "objectKey" TEXT NOT NULL UNIQUE, "contentType" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'PENDING_UPLOAD', "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "PostMedia" ("postId" UUID NOT NULL REFERENCES "Post"("id") ON DELETE CASCADE, "mediaId" UUID NOT NULL, "ordinal" INTEGER NOT NULL, "altText" TEXT, PRIMARY KEY ("postId", "mediaId"), UNIQUE ("postId", "ordinal"));
CREATE TABLE "OutboxEvent" ("id" UUID PRIMARY KEY, "topic" TEXT NOT NULL, "aggregateId" TEXT NOT NULL, "payload" JSONB NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, "publishedAt" TIMESTAMPTZ);
CREATE INDEX "OutboxEvent_publishedAt_createdAt_idx" ON "OutboxEvent" ("publishedAt", "createdAt");
