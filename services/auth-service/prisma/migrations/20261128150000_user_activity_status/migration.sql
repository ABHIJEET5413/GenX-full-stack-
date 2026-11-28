DO $$
BEGIN
  IF to_regclass('auth."User"') IS NOT NULL THEN
    ALTER TABLE auth."User"
      ADD COLUMN IF NOT EXISTS "showActivityStatus" BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS "lastActiveAt" TIMESTAMPTZ;
  ELSIF to_regclass('public."User"') IS NOT NULL THEN
    ALTER TABLE public."User"
      ADD COLUMN IF NOT EXISTS "showActivityStatus" BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS "lastActiveAt" TIMESTAMPTZ;
  END IF;
END $$;
