DO $$
DECLARE
  s TEXT;
BEGIN
  IF to_regclass('messaging."Conversation"') IS NOT NULL THEN
    s := 'messaging';
  ELSIF to_regclass('public."Conversation"') IS NOT NULL THEN
    s := 'public';
  ELSE
    RETURN;
  END IF;

  EXECUTE format('ALTER TABLE %I."Conversation" ADD COLUMN IF NOT EXISTS "lastMessageAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, ADD COLUMN IF NOT EXISTS "status" VARCHAR(16) NOT NULL DEFAULT ''ACTIVE''', s);
  EXECUTE format('CREATE INDEX IF NOT EXISTS "Conversation_status_lastMessageAt_id_idx" ON %I."Conversation" ("status", "lastMessageAt", "id")', s);

  EXECUTE format('ALTER TABLE %I."ConversationMember" ADD COLUMN IF NOT EXISTS "lastMessageAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, ADD COLUMN IF NOT EXISTS "lastReadAt" TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS "role" VARCHAR(16) NOT NULL DEFAULT ''MEMBER''', s);
  EXECUTE format('CREATE INDEX IF NOT EXISTS "ConversationMember_userId_lastMessageAt_idx" ON %I."ConversationMember" ("userId", "lastMessageAt")', s);
  EXECUTE format('CREATE INDEX IF NOT EXISTS "ConversationMember_userId_deletedAt_archivedAt_idx" ON %I."ConversationMember" ("userId", "deletedAt", "archivedAt")', s);

  EXECUTE format('ALTER TABLE %I."Message" ADD COLUMN IF NOT EXISTS "type" VARCHAR(24) NOT NULL DEFAULT ''TEXT'', ADD COLUMN IF NOT EXISTS "mediaUrls" JSONB, ADD COLUMN IF NOT EXISTS "mediaMeta" JSONB, ADD COLUMN IF NOT EXISTS "sharedPostId" UUID', s);
  EXECUTE format('CREATE INDEX IF NOT EXISTS "Message_conversationId_createdAt_idx" ON %I."Message" ("conversationId", "createdAt")', s);

  IF to_regclass(format('%I."MessageRequest"', s)) IS NOT NULL THEN
    EXECUTE format('ALTER TABLE %I."MessageRequest" ADD COLUMN IF NOT EXISTS "declineCooldownUntil" TIMESTAMPTZ', s);

    EXECUTE format($q$
      UPDATE %I."Conversation" c
      SET "status" = 'PENDING'
      FROM %I."MessageRequest" mr
      WHERE mr."conversationId" = c."id" AND mr."status" = 'PENDING'
    $q$, s, s);

    EXECUTE format($q$
      UPDATE %I."ConversationMember" cm
      SET "role" = 'SENDER'
      FROM %I."MessageRequest" mr
      WHERE mr."conversationId" = cm."conversationId"
        AND mr."requesterId" = cm."userId"
        AND mr."status" = 'PENDING'
    $q$, s, s);

    EXECUTE format($q$
      INSERT INTO %I."ConversationMember" ("conversationId", "userId", "joinedAt", "lastMessageAt", "role")
      SELECT mr."conversationId", mr."recipientId", mr."createdAt", COALESCE(c."lastMessageAt", mr."createdAt"), 'RECIPIENT'
      FROM %I."MessageRequest" mr
      JOIN %I."Conversation" c ON c."id" = mr."conversationId"
      WHERE mr."status" = 'PENDING'
      ON CONFLICT ("conversationId", "userId") DO UPDATE SET "role" = 'RECIPIENT'
    $q$, s, s, s);
  END IF;

  EXECUTE format($q$
    UPDATE %I."Conversation" c
    SET "lastMessageAt" = COALESCE(
      (SELECT MAX(m."createdAt") FROM %I."Message" m WHERE m."conversationId" = c."id"),
      c."createdAt"
    )
  $q$, s, s);

  EXECUTE format($q$
    UPDATE %I."ConversationMember" cm
    SET "lastMessageAt" = c."lastMessageAt"
    FROM %I."Conversation" c
    WHERE c."id" = cm."conversationId"
  $q$, s, s);
END $$;
