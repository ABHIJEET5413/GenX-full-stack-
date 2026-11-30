# GenX Play World — Audit, Research & Architecture Brief

## Step 1 — Blunt Audit of Current Build (`/play`)

Observed directly in Chromium (`1440×900` desktop & `390×844` mobile) on `main`:

1. **Not a Games Hub — Single Embedded Canvas**: Clicking **Online Games** drops the player directly onto one embedded game widget (`Neon Rail Rush`) beside the leaderboard. There is no browsable game library, no game cards with previews/tags/per-game active player counts/personal bests, no search/filter, and no choice of games.
2. **Amateur Primitive Art (`Neon Rail Rush`)**:
   - The player is a flat 2D purple rectangle with a yellow circle head and two white stick legs — zero torso/arm/leg animation, zero lane-bank tilt, zero roll tuck, zero jetpack rig, zero stumble/caught animation.
   - The chasing monster is literally a flat black circle with two red dots — zero menacing silhouette, zero gait, zero lunge.
   - Trains are flat 2D trapezoids with single flat colors and plain rectangle windshields — no depth shading, no side panels, no recessed windows, no roof HVAC/pantographs, no bogie wheels, no headlight beams, no motion cues.
   - Tracks are flat cyan lines on a solid dark void — no gravel ballast, no sleepers, no steel rail sheen, no overhead catenary gantries, no depth props, no city architecture, no atmospheric fog, and only 1 static dark backdrop.
3. **Weak Camera, Lighting & Speed Feel**: Static 2D fake-perspective camera with zero FOV boost as speed climbs, zero lane-switch spring/roll banking, zero jump elevation camera tracking, zero speed lines, minimal impact hitstop/shake, and no real 3D directional lighting, specular highlights, or shadows.
4. **Audio Gaps**: Background synth loop exists, but gameplay Foley lacks grounded footsteps, distinct rail/train whoosh, menacing monster growl, layered coin streak pitch escalation, jetpack thruster loop, and separate game-over sting.
5. **No Real Fullscreen / Pause / Loading Lifecycle**: Games play inside a small fixed card inside the page. There is no Fullscreen API entry (or full-window fallback), no real asset loading progress screen, no auto-pause on tab blur (`visibilitychange`) or fullscreen exit, no 3-2-1 resume countdown, no pause menu (Resume / Restart / Settings / Controls / Exit with run-in-progress confirm), and no graphics quality scaling.
6. **Game Feel & Input Polish**: No input buffering (pressing jump/lane-switch 120ms before landing gets dropped), no coyote time on train roofs, no first-play interactive control tutorial, and no squash-and-stretch or celebratory personal-best banner.
7. **Scoring & Presence Hardening Needed**: `PlayRunSession` lacks a cryptographically signed one-time run token + server-verified elapsed time floor + per-game physics bounds + anti-replay enforcement; `PlayPresence` tracks only realm/activity string instead of structured `gameKey` counts per game; leaderboard needs Redis ZSET fast-path + indexed DB fallback for 100k concurrent players.

---

## Step 2 — Portal & Endless Runner Research Patterns

Patterns synthesized from top browser game portals (**Poki**, **CrazyGames**) and commercial 3D endless runners:

- **Hub Card Architecture**: High-impact hero banner for the flagship title + responsive game library grid with live animated canvas/SVG key-art previews, hover lift/scale motion, genre chips, live `N playing now` pill per game, player's personal best & weekly rank badge, category filter pills + instant search, and unmistakable primary **Play** CTA.
- **One-Click Fullscreen Launch + Graceful Fallback**: Launching a game opens an immersive game stage attempting `requestFullscreen()` on user gesture with seamless fallback to a fixed full-viewport theater mode (`100dvw × 100dvh`), persistent Esc/Exit button (confirming before abandoning an active run), and zero scrollbars.
- **Branded Progress Loader**: Determinate loading progress bar driven by real `THREE.LoadingManager` asset callbacks (`Loading 3D world…`, `Rigging characters…`, `Compiling shaders…`) with smooth fade-in.
- **Auto-Pause & Resume Countdown**: Listening to `visibilitychange`, `blur`, and `fullscreenchange` automatically pauses active gameplay + ducks/pauses SFX; resuming triggers a crisp `3 · 2 · 1` countdown so players never die instantaneously after returning.
- **Commercial Endless Runner Readability & Camera Craft**:
  - High-contrast silhouette separation (bright readable player + vibrant detailed trains + glowing gold coins against atmospheric daylight/dusk/neon corridors).
  - Elevated over-the-shoulder chase camera (`FOV 58°→70°` scaling with speed) slightly tilted downward so 3 lanes and 120m of upcoming trains/ramps/barriers are cleanly readable at high speed.
  - Responsive input buffering (140ms jump/lane/roll buffer), coyote time off train roofs (100ms), snappy lane-switch ease with body lean, squash-and-stretch landing, particle bursts, speed lines at high speed/jetpack, and escalating coin chime combo pitch.

---

## Step 3 — Technology, Art & Architecture Decisions

| Area | Decision | Rationale |
|---|---|---|
| **3D Engine (`Neon Rail Rush`, `Apex Tower 3D`)** | **Three.js (WebGL2)** via `next/dynamic(..., { ssr: false })` | Real 3D camera, PBR materials, directional + hemisphere lighting, fog, skeletal `AnimationMixer`, instanced geometry, and zero bundle cost on non-`/play` routes (Home, Explore, Reels, Messages stay untouched). |
| **3D Characters, Monster & Scenery Art** | **Self-hosted CC0-1.0 Quaternius `.glb` models** (`apps/web/public/games/models/`) + **original procedural sculpted 3D trains, ramps, barriers & PBR CanvasTextures** | Eliminates primitive placeholder art completely. Rigged skeletal runner (`Run`, `Run_Left`, `Run_Right`, `Roll`, `HitRecieve`, `Death`, `Idle_Neutral`) and rigged animated monster (`Run`, `Jump`, `Attack`) plus real 3D multi-material buildings, streetlamps, neon signs, traffic signals, and sculpted multi-part beveled trains with windows, HVAC, pantographs, bogies, headlights & graffiti textures. |
| **3 Distinct Runner Environments** | Smooth live transitions every 600m: **Sunset Metro Yard** → **Neon Subway Undercity** → **Skyline Hyper-Overpass** | Dynamically shifts sky dome, directional/ambient light rigs, exponential fog, trackside architecture (city blocks / tunnel arches / cyber-bridge pylons), and color grading without frame drops or allocations. |
| **4 Distinct Launch Games** | 1) **Neon Rail Rush** (3D Three.js Endless Runner, flagship) · 2) **Apex Tower 3D** (3D Three.js Precision Skyscraper Stacker) · 3) **Void Strikers** (HD Canvas Space Wave Shooter with 3D-shaded sprites, boss waves & plasma upgrades) · 4) **Prism Breaker** (Neon Glass Brick Breaker with multiball, lasers, magnetic paddle & hand-crafted stages) | Varied genres (endless runner, quick-session precision, arcade shooter, arcade puzzle), each with distinct art direction, custom SFX, tutorial/instructions, fullscreen shell, pause menu, game over stats, and server-verified leaderboard scoring. |
| **Performance & Quality Scaling** | Fixed-timestep simulation + object/instance reuse, capped DPR, auto-FPS watchdog + manual `Low / Medium / High` quality setting, explicit `.dispose()` teardown | Locks 60fps on mid-range laptops, automatically scales pixel ratio & particle density if frame time rises, and guarantees zero WebGL/memory leaks across repeated runs. |
| **Audio Engine** | Modular Web Audio API synthesizer + procedural Foley mixer (`footsteps`, `coin combo`, `jump`, `roll`, `lane whoosh`, `power-up`, `hoverboard shield`, `stumble`, `monster growl`, `crash`, `laser`, `block chime`, `brick shatter`) | 100% original, zero licensing risk, instant load, handles browser autoplay unlock cleanly on first gesture, separate Music & SFX volume + mute toggles, and stops immediately on exit. |
| **Anti-Cheat Scoring & 100k-Scale Leaderboard** | Server-issued **HMAC-SHA256 signed one-time run token** bound to `PlayRunSession` (`ACTIVE` → `COMPLETED` atomic single-use update) + server wall-clock elapsed duration check + per-game physics/rules plausibility caps + per-user rate limit; **Redis ZSET** (`play:lb:<weekKey>:<gameKey>`) fast-path paired with indexed PostgreSQL `PlayWeeklyStanding` history | Prevents forged requests, replay attacks, and impossible scores; keeps `O(log N)` rank & top-K lookups sub-millisecond at 100,000+ concurrent players; ISO-week key (`YYYY-Www`) makes Monday 00:00 UTC rollover automatic and safe across multiple API instances while preserving past-week champions. |
| **Isolated Play Presence** | Strictly scoped to `/play` via heartbeat (`45s` TTL) + `sendBeacon` leave, now recording structured `gameKey` (`HUB` or active game ID) | Users browsing GenX feeds/messages never appear online in Play; both overall and per-game live player counts stay accurate in real time. |
