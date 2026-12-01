-- Watch Together V2: Live Lobby Discovery, 3-Tier Privacy, Stage Voice & Moderation
-- Additive and fully reversible. Do NOT run automatically against production .env.

ALTER TABLE "WatchParty"
  ADD COLUMN IF NOT EXISTS "privacy" VARCHAR(16) NOT NULL DEFAULT 'PRIVATE',
  ADD COLUMN IF NOT EXISTS "voicePolicy" VARCHAR(24) NOT NULL DEFAULT 'OPEN',
  ADD COLUMN IF NOT EXISTS "slowModeSec" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "chatFilterEnabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "tags" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "language" VARCHAR(16) NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS "shareCode" VARCHAR(32),
  ADD COLUMN IF NOT EXISTS "activeMemberCount" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS "chatClearedAt" TIMESTAMP(3);

-- Sync existing rows safely
UPDATE "WatchParty"
SET "privacy" = CASE WHEN "isPrivate" = true THEN 'PRIVATE' ELSE 'PUBLIC' END
WHERE "privacy" = 'PRIVATE' AND "isPrivate" = false;

CREATE UNIQUE INDEX IF NOT EXISTS "WatchParty_shareCode_key" ON "WatchParty"("shareCode");
CREATE INDEX IF NOT EXISTS "WatchParty_roomState_privacy_activeMemberCount_createdAt_id_idx"
  ON "WatchParty"("roomState", "privacy", "activeMemberCount" DESC, "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "WatchParty_roomState_privacy_createdAt_id_idx"
  ON "WatchParty"("roomState", "privacy", "createdAt" DESC, "id" DESC);

ALTER TABLE "WatchPartyMember"
  ADD COLUMN IF NOT EXISTS "canSpeak" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "handRaised" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "isViewOnly" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "chatMutedUntil" TIMESTAMP(3);

ALTER TABLE "WatchPartyChat"
  ADD COLUMN IF NOT EXISTS "meta" JSONB;
