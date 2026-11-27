-- Rebuild auth User model with AccountType, nullable fields, EmailOtp, and non-destructive backfill.
CREATE TYPE "AccountType" AS ENUM ('ANONYMOUS', 'NORMAL');

ALTER TABLE "User"
  ADD COLUMN "accountType" "AccountType" NOT NULL DEFAULT 'NORMAL',
  ADD COLUMN "name" TEXT,
  ADD COLUMN "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "dob" TIMESTAMPTZ,
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "googleId" TEXT,
  ADD COLUMN "expiresAt" TIMESTAMPTZ,
  ALTER COLUMN "email" DROP NOT NULL,
  ALTER COLUMN "birthDate" DROP NOT NULL;

-- Backfill all existing users as NORMAL with expiresAt = NULL and preserve all existing credentials/DOB/OAuth links.
UPDATE "User"
SET
  "accountType" = 'NORMAL',
  "expiresAt" = NULL,
  "dob" = COALESCE("dob", "birthDate"),
  "emailVerified" = ("status" = 'ACTIVE'),
  "username" = LOWER(TRIM("username")),
  "email" = CASE WHEN "email" IS NULL THEN NULL ELSE LOWER(TRIM("email")) END;

UPDATE "User" u
SET "passwordHash" = pc."passwordHash"
FROM "PasswordCredential" pc
WHERE pc."userId" = u."id"
  AND u."passwordHash" IS NULL;

UPDATE "User" u
SET "googleId" = oa."providerAccountId"
FROM "OAuthAccount" oa
WHERE oa."userId" = u."id"
  AND oa."provider" = 'google'
  AND u."googleId" IS NULL;

CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");
CREATE INDEX "User_expiresAt_idx" ON "User"("expiresAt");

CREATE TABLE "EmailOtp" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "codeHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EmailOtp_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "EmailOtp_userId_createdAt_idx" ON "EmailOtp"("userId", "createdAt");
CREATE INDEX "EmailOtp_expiresAt_idx" ON "EmailOtp"("expiresAt");

-- Reversible rollback note:
-- DROP TABLE IF EXISTS "EmailOtp";
-- DROP INDEX IF EXISTS "User_expiresAt_idx";
-- DROP INDEX IF EXISTS "User_googleId_key";
-- ALTER TABLE "User" DROP COLUMN IF EXISTS "expiresAt", DROP COLUMN IF EXISTS "googleId", DROP COLUMN IF EXISTS "passwordHash", DROP COLUMN IF EXISTS "dob", DROP COLUMN IF EXISTS "emailVerified", DROP COLUMN IF EXISTS "name", DROP COLUMN IF EXISTS "accountType";
-- DROP TYPE IF EXISTS "AccountType";
