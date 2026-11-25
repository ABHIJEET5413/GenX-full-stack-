ALTER TABLE "Profile" ADD COLUMN "presenceVisibility" TEXT NOT NULL DEFAULT 'EVERYONE';
ALTER TABLE "Profile" ADD COLUMN "verificationStatus" TEXT NOT NULL DEFAULT 'NONE';

CREATE TABLE "FollowRequestOperation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "requesterId" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FollowRequestOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FollowRequestOperation_userId_idempotencyKey_key" ON "FollowRequestOperation"("userId", "idempotencyKey");

CREATE TABLE "VerificationRequest" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VerificationRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VerificationRequest_userId_key" ON "VerificationRequest"("userId");

-- Down (reversible rollback):
-- DROP TABLE IF EXISTS "VerificationRequest";
-- DROP TABLE IF EXISTS "FollowRequestOperation";
-- ALTER TABLE "Profile" DROP COLUMN IF EXISTS "verificationStatus";
-- ALTER TABLE "Profile" DROP COLUMN IF EXISTS "presenceVisibility";
