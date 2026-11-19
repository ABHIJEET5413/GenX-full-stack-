CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "recipientId" UUID NOT NULL,
    "groupKey" TEXT NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "conversationId" UUID,
    "actorId" UUID NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "latestEventAt" TIMESTAMP(3) NOT NULL,
    "readAt" TIMESTAMP(3),
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Notification_recipientId_groupKey_key" ON "Notification"("recipientId", "groupKey");
CREATE INDEX "Notification_recipientId_latestEventAt_id_idx" ON "Notification"("recipientId", "latestEventAt", "id");

CREATE TABLE "NotificationEventOperation" (
    "id" UUID NOT NULL,
    "eventId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NotificationEventOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "NotificationEventOperation_eventId_key" ON "NotificationEventOperation"("eventId");
