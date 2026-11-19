# Phase 03 — social graph, profiles and privacy

Prerequisite: Phase 02 session identity.

1. [~] Ship user profiles, handles, bios, avatar/media references and verified-badge policy. Profile persistence foundation is implemented.
2. [~] Add follow, private follow request, block, mute, restrict and close-friends relationships. Follow/request, block, mute, restrict and close-friend preference persistence/policy foundations are implemented.
3. Enforce relationship checks in gateway policy and build privacy/default teen settings.
4. Add cursor lists for followers/following and suggestion read model.

Exit: relationship mutations are idempotent, blocked users cannot interact, and profile/privacy integration tests pass. Route composition tests are green; persistence integration remains UNVERIFIED-ENV until PostgreSQL is available.
