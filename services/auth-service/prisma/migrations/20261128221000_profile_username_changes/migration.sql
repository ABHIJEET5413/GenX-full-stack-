CREATE TABLE IF NOT EXISTS "UsernameChange" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "previousUsername" TEXT NOT NULL,
  "newUsername" TEXT NOT NULL,
  "changedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "UsernameChange_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "UsernameChange_userId_changedAt_idx"
  ON "UsernameChange"("userId", "changedAt");
