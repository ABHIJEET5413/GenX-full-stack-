CREATE TABLE "RelationshipPreference" ("sourceUserId" UUID NOT NULL, "targetUserId" UUID NOT NULL, "preference" TEXT NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY ("sourceUserId", "targetUserId", "preference"));
CREATE INDEX "RelationshipPreference_sourceUserId_preference_idx" ON "RelationshipPreference" ("sourceUserId", "preference");
