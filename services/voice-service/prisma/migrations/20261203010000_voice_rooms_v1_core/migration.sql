-- GenX Voice Rooms V1 Core Schema
-- Additive and fully reversible. Do NOT run automatically against production .env.

CREATE TABLE IF NOT EXISTS "VoiceProfile" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "voiceHandle" VARCHAR(24) NOT NULL,
  "displayName" VARCHAR(32) NOT NULL,
  "avatarUrl" TEXT,
  "bio" VARCHAR(140) NOT NULL DEFAULT '',
  "ageYears" INTEGER NOT NULL,
  "gender" VARCHAR(24) NOT NULL,
  "coinBalance" INTEGER NOT NULL DEFAULT 0,
  "popularity" INTEGER NOT NULL DEFAULT 0,
  "level" INTEGER NOT NULL DEFAULT 1,
  "dailyStreak" INTEGER NOT NULL DEFAULT 0,
  "lastCheckinDate" VARCHAR(16),
  "lastHandleChangedAt" TIMESTAMP(3),
  "suspendedAt" TIMESTAMP(3),
  "suspendedReason" VARCHAR(300),
  "activeRoomId" UUID,
  "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceProfile_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceProfile_userId_key" ON "VoiceProfile"("userId");
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceProfile_voiceHandle_key" ON "VoiceProfile"("voiceHandle");
CREATE INDEX IF NOT EXISTS "VoiceProfile_popularity_createdAt_id_idx" ON "VoiceProfile"("popularity" DESC, "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "VoiceProfile_suspendedAt_idx" ON "VoiceProfile"("suspendedAt");

CREATE TABLE IF NOT EXISTS "VoiceAgeDenial" (
  "userId" UUID NOT NULL,
  "declaredAge" INTEGER NOT NULL,
  "deniedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceAgeDenial_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE IF NOT EXISTS "VoiceProfileCorrection" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "voiceProfileId" UUID NOT NULL,
  "field" VARCHAR(16) NOT NULL,
  "requestedValue" VARCHAR(32) NOT NULL,
  "reason" VARCHAR(400) NOT NULL,
  "status" VARCHAR(16) NOT NULL DEFAULT 'PENDING',
  "idempotencyKey" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceProfileCorrection_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceProfileCorrection_voiceProfileId_idempotencyKey_key" ON "VoiceProfileCorrection"("voiceProfileId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "VoiceProfileCorrection_voiceProfileId_createdAt_idx" ON "VoiceProfileCorrection"("voiceProfileId", "createdAt" DESC);

CREATE TABLE IF NOT EXISTS "VoiceRoom" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "ownerProfileId" UUID NOT NULL,
  "title" VARCHAR(64) NOT NULL,
  "topic" VARCHAR(128) NOT NULL DEFAULT '',
  "roomType" VARCHAR(16) NOT NULL DEFAULT 'OPEN_SEATS',
  "seatCount" INTEGER NOT NULL DEFAULT 8,
  "partnerSeatEnabled" BOOLEAN NOT NULL DEFAULT true,
  "seatApprovalRequired" BOOLEAN NOT NULL DEFAULT false,
  "background" VARCHAR(32) NOT NULL DEFAULT 'AETHER_AURORA',
  "privacy" VARCHAR(16) NOT NULL DEFAULT 'PUBLIC',
  "passcodeHash" VARCHAR(128),
  "language" VARCHAR(16) NOT NULL DEFAULT 'en',
  "tags" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "slowModeSec" INTEGER NOT NULL DEFAULT 0,
  "status" VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
  "popularityScore" INTEGER NOT NULL DEFAULT 0,
  "seatedCount" INTEGER NOT NULL DEFAULT 1,
  "listenerCount" INTEGER NOT NULL DEFAULT 1,
  "chatClearedAt" TIMESTAMP(3),
  "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3),
  CONSTRAINT "VoiceRoom_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "VoiceRoom_status_popularityScore_createdAt_id_idx" ON "VoiceRoom"("status", "popularityScore" DESC, "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "VoiceRoom_status_roomType_createdAt_id_idx" ON "VoiceRoom"("status", "roomType", "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "VoiceRoom_status_createdAt_id_idx" ON "VoiceRoom"("status", "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "VoiceRoom_ownerProfileId_status_idx" ON "VoiceRoom"("ownerProfileId", "status");

CREATE TABLE IF NOT EXISTS "VoiceRoomSeat" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "roomId" UUID NOT NULL,
  "seatIndex" INTEGER NOT NULL,
  "genderRule" VARCHAR(16) NOT NULL DEFAULT 'ANY',
  "isPartnerSeat" BOOLEAN NOT NULL DEFAULT false,
  "isHostSeat" BOOLEAN NOT NULL DEFAULT false,
  "locked" BOOLEAN NOT NULL DEFAULT false,
  "mutedByHost" BOOLEAN NOT NULL DEFAULT false,
  "micOn" BOOLEAN NOT NULL DEFAULT false,
  "occupantProfileId" UUID,
  "disconnectedAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceRoomSeat_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VoiceRoomSeat_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "VoiceRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceRoomSeat_roomId_seatIndex_key" ON "VoiceRoomSeat"("roomId", "seatIndex");
CREATE INDEX IF NOT EXISTS "VoiceRoomSeat_roomId_occupantProfileId_idx" ON "VoiceRoomSeat"("roomId", "occupantProfileId");

CREATE TABLE IF NOT EXISTS "VoiceRoomMember" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "roomId" UUID NOT NULL,
  "voiceProfileId" UUID NOT NULL,
  "role" VARCHAR(16) NOT NULL DEFAULT 'LISTENER',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "seatRequestedIdx" INTEGER,
  "invitedSeatIdx" INTEGER,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastHeartbeatAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "leftAt" TIMESTAMP(3),
  CONSTRAINT "VoiceRoomMember_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VoiceRoomMember_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "VoiceRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceRoomMember_roomId_voiceProfileId_key" ON "VoiceRoomMember"("roomId", "voiceProfileId");
CREATE INDEX IF NOT EXISTS "VoiceRoomMember_roomId_active_idx" ON "VoiceRoomMember"("roomId", "active");

CREATE TABLE IF NOT EXISTS "VoiceRoomBan" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "roomId" UUID NOT NULL,
  "voiceProfileId" UUID NOT NULL,
  "bannedById" UUID NOT NULL,
  "reason" VARCHAR(240),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceRoomBan_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceRoomBan_roomId_voiceProfileId_key" ON "VoiceRoomBan"("roomId", "voiceProfileId");

CREATE TABLE IF NOT EXISTS "VoiceRoomChat" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "roomId" UUID NOT NULL,
  "senderProfileId" UUID,
  "senderHandle" VARCHAR(24) NOT NULL,
  "senderName" VARCHAR(32) NOT NULL,
  "senderLevel" INTEGER NOT NULL DEFAULT 1,
  "kind" VARCHAR(16) NOT NULL DEFAULT 'TEXT',
  "body" VARCHAR(420) NOT NULL,
  "meta" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceRoomChat_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VoiceRoomChat_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "VoiceRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "VoiceRoomChat_roomId_createdAt_id_idx" ON "VoiceRoomChat"("roomId", "createdAt" DESC, "id" DESC);

CREATE TABLE IF NOT EXISTS "VoiceCoinLedger" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "voiceProfileId" UUID NOT NULL,
  "deltaCoins" INTEGER NOT NULL,
  "balanceAfter" INTEGER NOT NULL,
  "reason" VARCHAR(40) NOT NULL,
  "refId" VARCHAR(80),
  "idempotencyKey" VARCHAR(120) NOT NULL,
  "meta" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceCoinLedger_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceCoinLedger_voiceProfileId_idempotencyKey_key" ON "VoiceCoinLedger"("voiceProfileId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "VoiceCoinLedger_voiceProfileId_createdAt_id_idx" ON "VoiceCoinLedger"("voiceProfileId", "createdAt" DESC, "id" DESC);

CREATE TABLE IF NOT EXISTS "VoiceGiftTransaction" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "roomId" UUID NOT NULL,
  "senderProfileId" UUID NOT NULL,
  "recipientProfileId" UUID NOT NULL,
  "giftId" VARCHAR(40) NOT NULL,
  "quantity" INTEGER NOT NULL,
  "totalCoins" INTEGER NOT NULL,
  "popularityGained" INTEGER NOT NULL,
  "comboCount" INTEGER NOT NULL DEFAULT 1,
  "targetMode" VARCHAR(16) NOT NULL DEFAULT 'SINGLE',
  "idempotencyKey" VARCHAR(120) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceGiftTransaction_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceGiftTransaction_senderProfileId_recipientProfileId_idempotencyKey_key" ON "VoiceGiftTransaction"("senderProfileId", "recipientProfileId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "VoiceGiftTransaction_senderProfileId_createdAt_id_idx" ON "VoiceGiftTransaction"("senderProfileId", "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "VoiceGiftTransaction_recipientProfileId_createdAt_id_idx" ON "VoiceGiftTransaction"("recipientProfileId", "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "VoiceGiftTransaction_roomId_createdAt_idx" ON "VoiceGiftTransaction"("roomId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "VoiceGiftTransaction_createdAt_idx" ON "VoiceGiftTransaction"("createdAt" DESC);

CREATE TABLE IF NOT EXISTS "VoiceRewardClaim" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "voiceProfileId" UUID NOT NULL,
  "rewardKey" VARCHAR(64) NOT NULL,
  "periodKey" VARCHAR(24) NOT NULL,
  "coinsAwarded" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceRewardClaim_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceRewardClaim_voiceProfileId_rewardKey_periodKey_key" ON "VoiceRewardClaim"("voiceProfileId", "rewardKey", "periodKey");
CREATE INDEX IF NOT EXISTS "VoiceRewardClaim_voiceProfileId_createdAt_idx" ON "VoiceRewardClaim"("voiceProfileId", "createdAt" DESC);

CREATE TABLE IF NOT EXISTS "VoiceMissionProgress" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "voiceProfileId" UUID NOT NULL,
  "metric" VARCHAR(32) NOT NULL,
  "periodKey" VARCHAR(24) NOT NULL,
  "value" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceMissionProgress_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceMissionProgress_voiceProfileId_metric_periodKey_key" ON "VoiceMissionProgress"("voiceProfileId", "metric", "periodKey");

CREATE TABLE IF NOT EXISTS "VoicePartnerBond" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "requesterId" UUID NOT NULL,
  "recipientId" UUID NOT NULL,
  "bondType" VARCHAR(16) NOT NULL DEFAULT 'PARTNER',
  "status" VARCHAR(16) NOT NULL DEFAULT 'PENDING',
  "affinityXp" INTEGER NOT NULL DEFAULT 0,
  "roomId" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "acceptedAt" TIMESTAMP(3),
  "endedAt" TIMESTAMP(3),
  CONSTRAINT "VoicePartnerBond_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "VoicePartnerBond_requesterId_status_idx" ON "VoicePartnerBond"("requesterId", "status");
CREATE INDEX IF NOT EXISTS "VoicePartnerBond_recipientId_status_idx" ON "VoicePartnerBond"("recipientId", "status");
CREATE INDEX IF NOT EXISTS "VoicePartnerBond_status_affinityXp_idx" ON "VoicePartnerBond"("status", "affinityXp" DESC);

CREATE TABLE IF NOT EXISTS "VoiceBlock" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "blockerId" UUID NOT NULL,
  "blockedId" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceBlock_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceBlock_blockerId_blockedId_key" ON "VoiceBlock"("blockerId", "blockedId");
CREATE INDEX IF NOT EXISTS "VoiceBlock_blockerId_idx" ON "VoiceBlock"("blockerId");

CREATE TABLE IF NOT EXISTS "VoiceFollow" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "followerId" UUID NOT NULL,
  "targetId" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceFollow_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceFollow_followerId_targetId_key" ON "VoiceFollow"("followerId", "targetId");
CREATE INDEX IF NOT EXISTS "VoiceFollow_followerId_idx" ON "VoiceFollow"("followerId");

CREATE TABLE IF NOT EXISTS "VoiceSafetyReport" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "reporterId" UUID NOT NULL,
  "targetType" VARCHAR(24) NOT NULL,
  "targetId" UUID NOT NULL,
  "roomId" UUID,
  "category" VARCHAR(32) NOT NULL,
  "details" VARCHAR(500) NOT NULL,
  "evidenceJson" JSONB,
  "status" VARCHAR(16) NOT NULL DEFAULT 'OPEN',
  "idempotencyKey" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VoiceSafetyReport_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VoiceSafetyReport_reporterId_idempotencyKey_key" ON "VoiceSafetyReport"("reporterId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "VoiceSafetyReport_status_createdAt_idx" ON "VoiceSafetyReport"("status", "createdAt" DESC);
