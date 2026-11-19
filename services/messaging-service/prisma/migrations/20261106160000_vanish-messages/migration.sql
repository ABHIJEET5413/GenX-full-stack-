ALTER TABLE "Message" ADD COLUMN "vanishAt" TIMESTAMP(3);
CREATE INDEX "Message_vanishAt_idx" ON "Message"("vanishAt");
