ALTER TABLE "Profile" ADD COLUMN "avatarMediaId" UUID;
ALTER TABLE "Profile" ADD COLUMN "verifiedBadge" BOOLEAN NOT NULL DEFAULT false;
