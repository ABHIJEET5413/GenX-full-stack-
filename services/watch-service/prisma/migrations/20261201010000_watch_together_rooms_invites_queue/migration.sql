-- Additive, reversible migration for GenX Watch Together private rooms, invites, bans, queue & media state.

ALTER TABLE "WatchParty"
  ADD COLUMN IF NOT EXISTS "videoTitle" TEXT NOT NULL DEFAULT 'YouTube Video',
  ADD COLUMN IF NOT EXISTS "isPrivate" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "roomState" VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN IF NOT EXISTS "controlPolicy" VARCHAR(16) NOT NULL DEFAULT 'HOST_ONLY',
  ADD COLUMN IF NOT EXISTS "locked" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "theme" VARCHAR(24) NOT NULL DEFAULT 'MIDNIGHT',
  ADD COLUMN IF NOT EXISTS "livekitRoomName" TEXT,
  ADD COLUMN IF NOT EXISTS "queue" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN IF NOT EXISTS "endedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "WatchParty_roomState_lastActivityAt_idx"
  ON "WatchParty" ("roomState", "lastActivityAt");

ALTER TABLE "WatchPartyMember"
  ADD COLUMN IF NOT EXISTS "role" VARCHAR(16) NOT NULL DEFAULT 'GUEST',
  ADD COLUMN IF NOT EXISTS "username" VARCHAR(40),
  ADD COLUMN IF NOT EXISTS "displayName" VARCHAR(80),
  ADD COLUMN IF NOT EXISTS "avatarUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "micEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "camEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "active" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "leftAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "WatchPartyMember_partyId_active_idx"
  ON "WatchPartyMember" ("partyId", "active");

ALTER TABLE "WatchPartyChat"
  ADD COLUMN IF NOT EXISTS "senderUsername" VARCHAR(40),
  ADD COLUMN IF NOT EXISTS "senderDisplayName" VARCHAR(80),
  ADD COLUMN IF NOT EXISTS "senderAvatarUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "kind" VARCHAR(16) NOT NULL DEFAULT 'TEXT';

CREATE TABLE IF NOT EXISTS "WatchPartyInvite" (
  "id" UUID NOT NULL,
  "partyId" UUID NOT NULL,
  "inviterId" UUID NOT NULL,
  "inviteeId" UUID NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'PENDING',
  "dmConversationId" UUID,
  "dmMessageId" UUID,
  "notificationId" UUID,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "respondedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WatchPartyInvite_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "WatchPartyInvite_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "WatchParty"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "WatchPartyInvite_partyId_inviteeId_key"
  ON "WatchPartyInvite" ("partyId", "inviteeId");
CREATE INDEX IF NOT EXISTS "WatchPartyInvite_inviteeId_status_createdAt_idx"
  ON "WatchPartyInvite" ("inviteeId", "status", "createdAt");
CREATE INDEX IF NOT EXISTS "WatchPartyInvite_partyId_status_idx"
  ON "WatchPartyInvite" ("partyId", "status");

CREATE TABLE IF NOT EXISTS "WatchPartyBan" (
  "partyId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "bannedBy" UUID NOT NULL,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WatchPartyBan_pkey" PRIMARY KEY ("partyId", "userId"),
  CONSTRAINT "WatchPartyBan_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "WatchParty"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
