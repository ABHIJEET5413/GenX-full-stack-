CREATE OR REPLACE FUNCTION sync_message_payload() RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    target_schema text := CASE
        WHEN to_regclass('messaging."MessagePayload"') IS NOT NULL THEN 'messaging'
        ELSE TG_TABLE_SCHEMA
    END;
BEGIN
    IF TG_OP = 'DELETE' OR NEW."body" IS NULL THEN
        EXECUTE format('DELETE FROM %I."MessagePayload" WHERE "messageId" = $1 AND "createdAt" = $2', target_schema)
        USING COALESCE(NEW."id", OLD."id"), COALESCE(NEW."createdAt", OLD."createdAt");
        RETURN COALESCE(NEW, OLD);
    END IF;
    EXECUTE format(
        'INSERT INTO %I."MessagePayload" ("messageId", "createdAt", "body") VALUES ($1, $2, $3) ON CONFLICT ("messageId", "createdAt") DO UPDATE SET "body" = EXCLUDED."body"',
        target_schema
    ) USING NEW."id", NEW."createdAt", NEW."body";
    RETURN NEW;
END;
$$;
