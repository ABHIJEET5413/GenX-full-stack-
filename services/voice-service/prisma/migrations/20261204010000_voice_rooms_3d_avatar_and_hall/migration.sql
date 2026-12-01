-- GenX Voice Rooms 3D Redesign (Solaris Penthouse v2)
-- Additive and reversible: adds 3D avatar customization config to VoiceProfile.
-- Rollback: ALTER TABLE "VoiceProfile" DROP COLUMN IF EXISTS "avatarConfig";

ALTER TABLE "VoiceProfile" ADD COLUMN IF NOT EXISTS "avatarConfig" JSONB;
