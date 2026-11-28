-- Read-only audit: list active FOLLOWING relationships whose target account is private.
-- Does NOT modify, convert, or delete any existing rows.

SELECT
  r."sourceUserId" AS follower_id,
  u_follower."username" AS follower_username,
  r."targetUserId" AS target_id,
  u_target."username" AS target_username,
  COALESCE(p."isPrivate", false) AS profile_is_private,
  COALESCE(ps."privateAccount", false) AS trust_private_account,
  r."status",
  r."createdAt" AS followed_at
FROM users."Relationship" r
LEFT JOIN users."Profile" p
  ON p."userId" = r."targetUserId"
LEFT JOIN auth."User" u_follower
  ON u_follower."id" = r."sourceUserId"
LEFT JOIN auth."User" u_target
  ON u_target."id" = r."targetUserId"
LEFT JOIN trust."PrivacySettings" ps
  ON ps."userId" = r."targetUserId"
WHERE r."status" = 'FOLLOWING'
  AND (
    COALESCE(p."isPrivate", false) = true
    OR COALESCE(ps."privateAccount", false) = true
  )
ORDER BY r."createdAt" DESC;
