-- Add persistent JSONB Truth & Dare / Room Game state to VoiceRoom
ALTER TABLE "VoiceRoom" ADD COLUMN IF NOT EXISTS "gameState" JSONB;
