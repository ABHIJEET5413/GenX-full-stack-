CREATE TABLE "GameMatch" (
    "id" UUID NOT NULL,
    "kind" VARCHAR(32) NOT NULL,
    "mode" VARCHAR(16) NOT NULL,
    "status" VARCHAR(16) NOT NULL DEFAULT 'WAITING',
    "creatorId" UUID NOT NULL,
    "winnerId" UUID,
    "rematchOfId" UUID,
    "turn" INTEGER NOT NULL DEFAULT 0,
    "eloDelta" INTEGER NOT NULL DEFAULT 0,
    "state" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameMatch_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GameParticipant" (
    "matchId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "role" VARCHAR(16) NOT NULL DEFAULT 'PLAYER',
    "seat" INTEGER NOT NULL DEFAULT 0,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameParticipant_pkey" PRIMARY KEY ("matchId","userId")
);

CREATE TABLE "GameMove" (
    "id" UUID NOT NULL,
    "matchId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "turn" INTEGER NOT NULL,
    "action" JSONB NOT NULL,
    "resultState" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameMove_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PlayerRating" (
    "userId" UUID NOT NULL,
    "kind" VARCHAR(32) NOT NULL,
    "elo" INTEGER NOT NULL DEFAULT 1200,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "losses" INTEGER NOT NULL DEFAULT 0,
    "draws" INTEGER NOT NULL DEFAULT 0,
    "gamesPlayed" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlayerRating_pkey" PRIMARY KEY ("userId","kind")
);

CREATE TABLE "OutboxEvent" (
    "id" UUID NOT NULL,
    "topic" VARCHAR(128) NOT NULL,
    "payload" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GameOperation" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "idempotencyKey" UUID NOT NULL,
    "matchId" UUID NOT NULL,
    "action" VARCHAR(24) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameOperation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "GameMatch_kind_createdAt_id_idx" ON "GameMatch"("kind", "createdAt", "id");
CREATE INDEX "GameMatch_createdAt_id_idx" ON "GameMatch"("createdAt", "id");
CREATE INDEX "GameParticipant_userId_matchId_idx" ON "GameParticipant"("userId", "matchId");
CREATE UNIQUE INDEX "GameMove_matchId_idempotencyKey_key" ON "GameMove"("matchId", "idempotencyKey");
CREATE INDEX "GameMove_matchId_turn_id_idx" ON "GameMove"("matchId", "turn", "id");
CREATE INDEX "PlayerRating_kind_elo_userId_idx" ON "PlayerRating"("kind", "elo", "userId");
CREATE INDEX "OutboxEvent_publishedAt_createdAt_id_idx" ON "OutboxEvent"("publishedAt", "createdAt", "id");
CREATE UNIQUE INDEX "GameOperation_userId_idempotencyKey_key" ON "GameOperation"("userId", "idempotencyKey");

ALTER TABLE "GameParticipant" ADD CONSTRAINT "GameParticipant_matchId_fkey"
    FOREIGN KEY ("matchId") REFERENCES "GameMatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GameMove" ADD CONSTRAINT "GameMove_matchId_fkey"
    FOREIGN KEY ("matchId") REFERENCES "GameMatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
