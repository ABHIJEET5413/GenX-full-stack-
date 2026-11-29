# ADR 0003 — Client Data Layer, Optimistic Mutations & Virtualization

- **Date:** 2026-11-29
- **Status:** Proposed for Phase 3

## Context
Today, `apps/web` fetches data with raw `useEffect` + `fetch` calls in `apps/web/lib/social-api.ts` and deduplicates only author profiles in an ad-hoc `Map` (`apps/web/lib/feed-hydration.ts`). As a result:
- `PostCard` triggers 3 extra HTTP requests per post on the Home feed (`feed-hydration.ts:76-88`).
- Navigating between Home, Profile, Explore, and `/p/[postId]` does not share a normalized post/like/save/follow cache consistently across tabs and infinite feeds.
- Long feeds, Explore grids, Reels, and DM threads render unbounded DOM nodes without virtualization, risking memory growth and scroll jank.

## Decision
1. **Adopt `@tanstack/react-query` (v5)** in `apps/web` during Phase 3.1:
   - Use `useInfiniteQuery` for keyset-cursor feeds, Explore grids, Reels decks, Notifications, and DM history.
   - Perform optimistic mutations (`like`, `save`, `follow`, `comment`) with snapshot rollback on error and idempotency keys on every mutation.
   - Prefetch adjacent post/reel/profile data on hover/intent and next-reel media on scroll.
2. **Adopt `@tanstack/react-virtual`** in `apps/web` during Phase 3.1–3.5:
   - Virtualize long Home feeds, Explore grids, Reels snap decks (keeping only `current ± 2` video elements mounted so memory stays flat after hundreds of reels), and DM message lists.

## Alternatives Considered
- **Custom Context + `Map` store:** Re-invents stale-while-revalidate, request deduplication, infinite cursor merging, and rollback handling with higher bug risk.
- **Redux Toolkit / RTK Query:** Heavier boilerplate for a Next.js App Router client with REST endpoints and Socket.io event patching.

## Consequences
- Socket.io real-time events (`comment-new`, `notification:new`, `conversation:message`, `follow:accepted`) patch the TanStack Query cache directly via `queryClient.setQueryData`.
- Zero `offset:`/`skip:` pagination is introduced; all `getNextPageParam` functions consume backend keyset `nextCursor`.
