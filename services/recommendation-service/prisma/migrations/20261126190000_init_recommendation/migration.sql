CREATE TABLE "RecommendationCandidate" (
    "id" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "surface" VARCHAR(16) NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "tags" TEXT[],
    "engagement" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "freshnessMs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecommendationCandidate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CreatorBioProfile" (
    "userId" UUID NOT NULL,
    "headline" TEXT NOT NULL DEFAULT '',
    "links" JSONB NOT NULL DEFAULT '[]',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CreatorBioProfile_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "CreatorSubscription" (
    "id" UUID NOT NULL,
    "subscriberId" UUID NOT NULL,
    "creatorId" UUID NOT NULL,
    "tier" VARCHAR(16) NOT NULL,
    "testMode" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreatorSubscription_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CreatorTip" (
    "id" UUID NOT NULL,
    "senderId" UUID NOT NULL,
    "creatorId" UUID NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "note" TEXT,
    "testMode" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreatorTip_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CreatorOperation" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "resourceId" UUID NOT NULL,
    "action" VARCHAR(32) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreatorOperation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OutboxEvent" (
    "id" UUID NOT NULL,
    "topic" VARCHAR(128) NOT NULL,
    "payload" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RecommendationCandidate_surface_createdAt_id_idx" ON "RecommendationCandidate"("surface", "createdAt", "id");
CREATE UNIQUE INDEX "CreatorSubscription_subscriberId_creatorId_key" ON "CreatorSubscription"("subscriberId", "creatorId");
CREATE INDEX "CreatorSubscription_creatorId_createdAt_idx" ON "CreatorSubscription"("creatorId", "createdAt");
CREATE INDEX "CreatorTip_creatorId_createdAt_idx" ON "CreatorTip"("creatorId", "createdAt");
CREATE UNIQUE INDEX "CreatorOperation_userId_idempotencyKey_key" ON "CreatorOperation"("userId", "idempotencyKey");
CREATE INDEX "OutboxEvent_publishedAt_createdAt_id_idx" ON "OutboxEvent"("publishedAt", "createdAt", "id");
