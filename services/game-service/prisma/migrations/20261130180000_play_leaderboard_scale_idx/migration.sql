-- Additive covering index for 100k-player descending weekly leaderboard ranking & keyset pagination.
-- Reversible via DROP INDEX IF EXISTS "PlayWeeklyStanding_weekKey_gameKey_bestScore_desc_idx";
CREATE INDEX IF NOT EXISTS "PlayWeeklyStanding_weekKey_gameKey_bestScore_desc_idx"
  ON "PlayWeeklyStanding" ("weekKey", "gameKey", "bestScore" DESC, "userId" ASC);
