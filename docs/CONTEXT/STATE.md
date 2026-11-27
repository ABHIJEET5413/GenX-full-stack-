# Current state

- Session update: Moved content publishing out of the Home feed into a global sidebar & mobile bottom-bar "Upload" modal/sheet flow (`UploadModal` + reusable `PostComposer` with step 1 Post/Reel chooser, step 2 forms with real XHR progress bar, inline errors preserving drafts, client + server 100 MB / 90s / MP4-only Reel validation, and Esc/backdrop/Tab focus trap). Kept `Post.kind` (`POST` | `REEL`) without risky DB migrations, scoped `Home` & `Profile` (`/v1/feed`, `/v1/posts/me`, `LiveFeed`, `ProfileSettings`) strictly to `kind='POST'`, scoped Reels (`/v1/reels`) strictly to `kind='REEL'` with future `scheduledAt` + `ScheduledPostPublisher` support, enforced `NORMAL` account upload locks (`403 NORMAL_ACCOUNT_REQUIRED`), and polished `.sidebarScroll` thin theme-colored scrollbar.

- Current phase: Upload Flow & Feed Separation (`v1.1.2`)
- NEXT STEP: Push to GitHub and verify live Vercel/Render deployment (`genx-api-gateway` & `gen-x-full-stack`) once deployed.
- Last green commit: `main` (prior to commit of Upload Flow changes)
- In-flight branch: `main`
- Completed (Deployment Setup):
  - Vercel web frontend deployed at `https://gen-x-full-stack.vercel.app`.
  - Neon PostgreSQL schemas migrated (`prisma migrate deploy` across all 13 services).
  - `scripts/start-backend.ts` & `scripts/start-secondary.ts`: in-process service runners keeping primary (gateway + 7 services) and secondary (HTTP router + 6 services) around `155MB` RSS each.
  - `apps/api-gateway/src/index.ts`: extended upstream timeout (`60_000ms`) for remote Render secondary endpoints to survive free-tier cold starts.
  - `services/{auth,user,content,messaging}-service/prisma/schema.prisma`: restored `output = "../src/generated/prisma"` so Linux `prisma generate` writes engines into `./generated/prisma`.
- Open blockers / deferred external checks: Docker Desktop daemon stopped locally; Render & Vercel redeploy pending push of simplified auth build.
- Environment limits: Windows host with Node v22.17.1, Git 2.50.1, Docker CLI 29.9.3 (daemon stopped).
- Feature flags: `NEXT_PUBLIC_ENABLE_DEMO`, `ENABLE_FEED_READ_MODEL`, `ENABLE_FEED_CACHE`, `ENABLE_OBJECT_STORAGE`, `ENABLE_HYBRID_FANOUT`, `ENABLE_FEED_RANKING`, `ENABLE_SCHEDULED_POSTS`, `ENABLE_REALTIME`, `ENABLE_REALTIME_REDIS`, `ENABLE_PRESENCE`, `ENABLE_LINK_PREVIEWS`, `ENABLE_MESSAGING_OUTBOX`, `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`, `ENABLE_MEILISEARCH`, `ENABLE_LIVEKIT`, `ENABLE_MARKETPLACE_LITE`, `ENABLE_CREATOR_MONETIZATION`, `ENABLE_EXPERIMENT_RERANK`.
