CREATE TABLE "MultipartUpload" (
  "mediaId" UUID PRIMARY KEY REFERENCES "MediaAsset"("id") ON DELETE CASCADE,
  "ownerId" UUID NOT NULL,
  "storageUploadId" TEXT NOT NULL UNIQUE,
  "partSize" INTEGER NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "completedAt" TIMESTAMPTZ
);
CREATE INDEX "MultipartUpload_ownerId_expiresAt_idx" ON "MultipartUpload" ("ownerId", "expiresAt");
