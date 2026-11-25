CREATE TABLE "MessagePayload" (
    "messageId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL,
    "body" TEXT,
    PRIMARY KEY ("messageId", "createdAt")
) PARTITION BY RANGE ("createdAt");

CREATE TABLE "MessagePayload_2026_11" PARTITION OF "MessagePayload"
    FOR VALUES FROM ('2026-11-01T00:00:00.000Z') TO ('2026-12-01T00:00:00.000Z');
CREATE TABLE "MessagePayload_2026_12" PARTITION OF "MessagePayload"
    FOR VALUES FROM ('2026-12-01T00:00:00.000Z') TO ('2027-01-01T00:00:00.000Z');
CREATE TABLE "MessagePayload_default" PARTITION OF "MessagePayload" DEFAULT;
CREATE INDEX "MessagePayload_messageId_idx" ON "MessagePayload" ("messageId");

INSERT INTO "MessagePayload" ("messageId", "createdAt", "body")
SELECT "id", "createdAt", "body" FROM "Message"
ON CONFLICT ("messageId", "createdAt") DO UPDATE SET "body" = EXCLUDED."body";

CREATE FUNCTION sync_message_payload() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        DELETE FROM "MessagePayload" WHERE "messageId" = OLD."id" AND "createdAt" = OLD."createdAt";
        RETURN OLD;
    END IF;
    INSERT INTO "MessagePayload" ("messageId", "createdAt", "body")
    VALUES (NEW."id", NEW."createdAt", NEW."body")
    ON CONFLICT ("messageId", "createdAt") DO UPDATE SET "body" = EXCLUDED."body";
    RETURN NEW;
END;
$$;

CREATE TRIGGER "Message_payload_after_write"
AFTER INSERT OR UPDATE OF "body" ON "Message"
FOR EACH ROW EXECUTE FUNCTION sync_message_payload();
CREATE TRIGGER "Message_payload_after_delete"
AFTER DELETE ON "Message"
FOR EACH ROW EXECUTE FUNCTION sync_message_payload();
