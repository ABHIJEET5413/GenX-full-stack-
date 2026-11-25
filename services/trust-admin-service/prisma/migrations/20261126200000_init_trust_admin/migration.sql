CREATE TABLE "SafetyReport" (
    "id" UUID NOT NULL,
    "reporterId" UUID NOT NULL,
    "targetType" VARCHAR(24) NOT NULL,
    "targetId" UUID NOT NULL,
    "category" VARCHAR(32) NOT NULL,
    "details" TEXT NOT NULL,
    "status" VARCHAR(24) NOT NULL DEFAULT 'OPEN',
    "reviewerId" UUID,
    "resolution" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "SafetyReport_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SafetyAppeal" (
    "id" UUID NOT NULL,
    "reportId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "statement" TEXT NOT NULL,
    "status" VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SafetyAppeal_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PrivacySettings" (
    "userId" UUID NOT NULL,
    "ageYears" INTEGER NOT NULL,
    "isTeen" BOOLEAN NOT NULL DEFAULT false,
    "privateAccount" BOOLEAN NOT NULL DEFAULT false,
    "allowStrangerDms" BOOLEAN NOT NULL DEFAULT true,
    "personalizedAds" BOOLEAN NOT NULL DEFAULT false,
    "sensitiveContentFilter" VARCHAR(16) NOT NULL DEFAULT 'STANDARD',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PrivacySettings_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "DataRightSaga" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "kind" VARCHAR(16) NOT NULL,
    "status" VARCHAR(24) NOT NULL,
    "bundleUrl" TEXT,
    "scheduledAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DataRightSaga_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AdminAuditLog" (
    "id" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "actorRole" VARCHAR(24) NOT NULL,
    "action" VARCHAR(48) NOT NULL,
    "targetId" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TrustOperation" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "resourceId" UUID NOT NULL,
    "action" VARCHAR(32) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrustOperation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OutboxEvent" (
    "id" UUID NOT NULL,
    "topic" VARCHAR(128) NOT NULL,
    "payload" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SafetyReport_status_createdAt_id_idx" ON "SafetyReport"("status", "createdAt", "id");
CREATE INDEX "SafetyAppeal_reportId_createdAt_idx" ON "SafetyAppeal"("reportId", "createdAt");
CREATE INDEX "DataRightSaga_userId_kind_createdAt_idx" ON "DataRightSaga"("userId", "kind", "createdAt");
CREATE INDEX "AdminAuditLog_createdAt_id_idx" ON "AdminAuditLog"("createdAt", "id");
CREATE UNIQUE INDEX "TrustOperation_userId_idempotencyKey_key" ON "TrustOperation"("userId", "idempotencyKey");
CREATE INDEX "OutboxEvent_publishedAt_createdAt_id_idx" ON "OutboxEvent"("publishedAt", "createdAt", "id");

ALTER TABLE "SafetyAppeal" ADD CONSTRAINT "SafetyAppeal_reportId_fkey"
    FOREIGN KEY ("reportId") REFERENCES "SafetyReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;
