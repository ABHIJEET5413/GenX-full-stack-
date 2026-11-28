CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA public;

DO $$
BEGIN
  IF to_regclass('auth."User"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "User_username_lower_pattern_idx" ON auth."User" (lower("username") text_pattern_ops);
    CREATE INDEX IF NOT EXISTS "User_username_trgm_idx" ON auth."User" USING GIN (lower("username") public.gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS "User_name_trgm_idx" ON auth."User" USING GIN (lower(coalesce("name", '')) public.gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS "User_accountType_idx" ON auth."User" ("accountType");
  END IF;

  IF to_regclass('users."Profile"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "Profile_displayName_trgm_idx" ON users."Profile" USING GIN (lower("displayName") public.gin_trgm_ops);
  END IF;

  IF to_regclass('content."Post"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "Post_status_scheduledAt_createdAt_idx" ON content."Post" ("status", "scheduledAt", "createdAt" DESC, "id" DESC);
    CREATE INDEX IF NOT EXISTS "Post_caption_trgm_idx" ON content."Post" USING GIN (lower(coalesce("caption", '')) public.gin_trgm_ops);
  END IF;

  IF to_regclass('content."PostTag"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "PostTag_tag_lower_pattern_idx" ON content."PostTag" (lower("tag") text_pattern_ops);
    CREATE INDEX IF NOT EXISTS "PostTag_tag_trgm_idx" ON content."PostTag" USING GIN (lower("tag") public.gin_trgm_ops);
  END IF;

  IF to_regclass('search."SearchDocument"') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS "SearchDocument_title_trgm_idx" ON search."SearchDocument" USING GIN (lower("title") public.gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS "SearchDocument_subtitle_trgm_idx" ON search."SearchDocument" USING GIN (lower(coalesce("subtitle", '')) public.gin_trgm_ops);
  END IF;
END $$;
