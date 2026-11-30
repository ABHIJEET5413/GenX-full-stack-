-- Additive, reversible migration adding Watch Together invite privacy policy (EVERYONE | FOLLOWING | NOBODY).

ALTER TABLE "PrivacySettings"
  ADD COLUMN IF NOT EXISTS "watchInvitePolicy" VARCHAR(16) NOT NULL DEFAULT 'EVERYONE';
