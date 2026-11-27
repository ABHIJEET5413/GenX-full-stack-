# Auth & Access Control Verification Checklist

## Automated Verification Suites

- `@genx/auth-service`: `src/auth-rebuild.integration.test.ts`, `src/auth-unit-security.test.ts`
- `@genx/api-gateway`: `src/anonymous-access.test.ts`, `src/access-verifier.test.ts`
- `@genx/messaging-service`: `src/realtime.test.ts` (Socket.io rejects `ANONYMOUS` & expired tokens)
- `@genx/content-service`: `src/app.test.ts` (blocks `ANONYMOUS` writes, allows public feed reads)
- `@genx/i18n`: `src/index.test.ts` (EN / HI parity)
- `@genx/web`: `lib/clients.test.ts` and `next build`

## Manual Production Checklist (Vercel + Render + Neon)

1. **Welcome Gate (`/`)**: Open `/` in an incognito browser -> verify welcome screen renders `"Create account"` and `"Sign in"` with no feed data fetched or visible.
2. **Normal Signup & Email OTP**: Choose Normal -> submit name, username, DOB (13+), email, password, confirm password + Turnstile -> verify 6-digit OTP email arrives -> submit wrong OTP 5 times to confirm `429 OTP_MAX_ATTEMPTS` lockout, resend after 60s -> verify valid OTP -> land on `/` -> sign out -> sign in with `username + password` (mixed case) and `email + password`.
3. **Negative Validations**: Verify wrong password returns `"Invalid credentials"`, duplicate username/email returns `409`, and underage DOB (< 13) is rejected client- and server-side.
4. **Anonymous (Guest) Flow & Access Control**:
   - Create Anonymous account (`username` only + Turnstile) -> verify `/` shows `"Guest mode: your account is deleted in 24h. Complete your account to keep it."` with live countdown + `"Complete account"` button.
   - Verify public Feed, Explore, and Reels display `"GenX user"` with no `authorId`, username, or avatar links in Network JSON responses.
   - Verify Messages/Calls/Profile/etc. nav items are locked (`"Complete your account to unlock"`), direct API write requests return `403`, and Socket.io rejects the anonymous connection.
5. **Account Completion Upgrade**: Click `"Complete account"`, verify OTP (or `"Link Google"` with DOB) -> verify same `user.id` and `username` preserved, `expiresAt = null`, all routes unlocked, and account survives the 10-minute cleanup job.
6. **Expiry & Auto-Delete**: Test expired anonymous cookie returns `401` and clears cookie; trigger `POST /auth/cron/cleanup-anonymous` with `x-cron-secret` and confirm expired guest rows are removed while `NORMAL` accounts remain intact.
7. **Google Flows**: Test new Google user onboarding (`username + dob` prefilling name), existing verified-email auto-linking, and in-place anonymous-to-normal Google upgrade.
8. **Themes & Localization**: Toggle Dark / Neon / Cyberpunk / Light / System themes and `EN / हि` across Gate, Signup, Sign In, Complete Account, and Guest Banner on desktop (`1280px`) and mobile (`390px`).
