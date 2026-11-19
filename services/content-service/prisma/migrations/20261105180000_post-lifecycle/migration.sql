ALTER TABLE "Post" ADD COLUMN "pinnedAt" TIMESTAMPTZ;
CREATE TABLE "PostMutation" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "authorId" UUID NOT NULL,
  "postId" UUID NOT NULL,
  "action" TEXT NOT NULL,
  "idempotencyKey" UUID NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id"),
  UNIQUE ("authorId", "idempotencyKey")
);
CREATE INDEX "PostMutation_postId_createdAt_idx" ON "PostMutation" ("postId", "createdAt");
