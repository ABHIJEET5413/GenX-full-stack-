ALTER TABLE "CallSession"
  ADD COLUMN IF NOT EXISTS "answeredAt" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "endReason" VARCHAR(24),
  ADD COLUMN IF NOT EXISTS "lastHeartbeatAt" TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS "CallSession_status_createdAt_idx"
  ON "CallSession" ("status", "createdAt");
