DO $$
BEGIN
  IF to_regclass('auth."User"') IS NOT NULL THEN
    ALTER TABLE auth."User"
      ADD COLUMN IF NOT EXISTS "lat" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "lng" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "locationUpdatedAt" TIMESTAMP(3),
      ADD COLUMN IF NOT EXISTS "showNearby" BOOLEAN NOT NULL DEFAULT false;

    CREATE INDEX IF NOT EXISTS "User_showNearby_lat_lng_locationUpdatedAt_idx"
      ON auth."User" ("showNearby", "lat", "lng", "locationUpdatedAt");
  ELSIF to_regclass('public."User"') IS NOT NULL THEN
    ALTER TABLE public."User"
      ADD COLUMN IF NOT EXISTS "lat" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "lng" DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS "locationUpdatedAt" TIMESTAMP(3),
      ADD COLUMN IF NOT EXISTS "showNearby" BOOLEAN NOT NULL DEFAULT false;

    CREATE INDEX IF NOT EXISTS "User_showNearby_lat_lng_locationUpdatedAt_idx"
      ON public."User" ("showNearby", "lat", "lng", "locationUpdatedAt");
  END IF;
END $$;
