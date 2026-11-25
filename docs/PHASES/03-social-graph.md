# Phase 03 — social graph, profiles and privacy

Prerequisite: Phase 02 session identity.

1. [~] Ship user profiles, handles, bios, avatar/media references and verified-badge policy. Profile persistence, verification request submission (`VerificationRequest`), `verificationStatus`/`verifiedBadge`, and `presenceVisibility` (`EVERYONE`/`FOLLOWERS`/`NOBODY`) are implemented in `user-service`.
2. [~] Add follow, private follow request, block, mute, restrict and close-friends relationships. Follow/unfollow, block/unblock, preference set/remove/list (`MUTE`, `RESTRICT`, `CLOSE_FRIEND`), follow-request listing, and idempotent accept/decline (`FollowRequestOperation`) are implemented in `user-service`.
3. [~] Enforce relationship checks in gateway policy and build privacy/default teen settings. JWT-derived teen accounts are server-forced private; `getProfileForViewer` respects bidirectional blocks, private-account redaction (`canViewFullProfile`), and presence visibility rules; an authenticated interaction-policy endpoint is available for downstream services. Gateway wiring for the new `user-service` endpoints remains pending.
4. [x] Add cursor lists for followers/following, follow requests, preferences, and suggestion read model in `user-service`.

Exit: relationship mutations are idempotent, blocked users cannot interact, and profile/privacy integration tests pass. `user-service` unit tests (`src/app.test.ts`), `prisma generate`, and `tsc --noEmit` pass; `src/social.integration.test.ts` remains unverified in this environment without PostgreSQL running.
