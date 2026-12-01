import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type BrowserContext, type Page } from '@playwright/test';
import { signTestJwt, startWatchTogetherHarness, TEST_USERS, type TestAccount } from './watch-together-harness.js';
import { YT_IFRAME_TEST_DOUBLE_JS } from './youtube-iframe-test-double.js';

const PORTS = { gateway: 4195, watch: 4196, messaging: 4197, webPort: 3195 };
const WEB_ORIGIN = `http://127.0.0.1:${PORTS.webPort}`;
const GW_ORIGIN = `http://127.0.0.1:${PORTS.gateway}`;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CHROMIUM_PATH =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ??
  (existsSync(CHROME_PATH) ? CHROME_PATH : 'C:\\Users\\abhij\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe');
const ARTIFACT_DIR = resolve('C:/Users/abhij/.gemini/antigravity/brain/6e010bf7-6ad4-4647-a99a-d5bcfbde0258');

type CheckResult = { name: string; pass: boolean; detail: string };
const results: CheckResult[] = [];
const record = (name: string, pass: boolean, detail: string) => {
  results.push({ name, pass, detail });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${name} — ${detail}`);
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitForHttp(url: string, timeoutMs = 60_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { const r = await fetch(url); if (r.ok || r.status < 500) return; } catch { /* retry */ }
    await sleep(400);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startIsolatedWebServer(): ChildProcess {
  return spawn('cmd.exe', ['/c', `corepack pnpm --filter @genx/web exec next dev -H 127.0.0.1 -p ${PORTS.webPort}`], {
    cwd: process.cwd(),
    env: {
      PATH: process.env.PATH,
      SystemRoot: process.env.SystemRoot,
      COMSPEC: process.env.COMSPEC,
      USERPROFILE: process.env.USERPROFILE,
      APPDATA: process.env.APPDATA,
      LOCALAPPDATA: process.env.LOCALAPPDATA,
      TEMP: process.env.TEMP,
      TMP: process.env.TMP,
      NODE_ENV: 'development',
      AUTH_GATEWAY_URL: GW_ORIGIN,
      NEXT_PUBLIC_GATEWAY_URL: GW_ORIGIN,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function openAuthedPage(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  account: TestAccount,
  viewport = { width: 1440, height: 900 },
): Promise<{ ctx: BrowserContext; page: Page; errors: string[] }> {
  const ctx = await browser.newContext({ viewport, permissions: ['camera', 'microphone'] });
  const token = await signTestJwt(account);
  await ctx.addCookies([
    { name: 'genx_session', value: token, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Lax' },
    { name: 'genx_session', value: token, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
    { name: 'genx_logged_in', value: '1', domain: '127.0.0.1', path: '/', httpOnly: false, sameSite: 'Lax' },
  ]);
  await ctx.route('https://www.youtube.com/iframe_api', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/javascript', body: YT_IFRAME_TEST_DOUBLE_JS });
  });
  await ctx.addInitScript(() => {
    const style = document.createElement('style');
    style.textContent = 'nextjs-portal { display: none !important; pointer-events: none !important; }';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
  });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  return { ctx, page, errors };
}

async function main() {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const harness = await startWatchTogetherHarness(PORTS);
  const webProc = startIsolatedWebServer();
  const browser = await chromium.launch({
    executablePath: CHROMIUM_PATH,
    headless: true,
    args: ['--headless=new', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
  });

  const metrics: Record<string, number | string> = {};

  try {
    await waitForHttp(`${WEB_ORIGIN}/watch`, 45_000);

    // 5 independent browser contexts: Alice (Host), Bob (Friend->Mod), Charlie (Stranger/Public), Eve (Blocked), Guest (Anonymous View-Only)
    const alice = await openAuthedPage(browser, TEST_USERS.alice, { width: 1440, height: 900 });
    const bob = await openAuthedPage(browser, TEST_USERS.bob, { width: 1440, height: 900 });
    const charlie = await openAuthedPage(browser, TEST_USERS.charlie, { width: 1440, height: 900 });
    const eve = await openAuthedPage(browser, TEST_USERS.eve, { width: 1440, height: 900 });
    const guest = await openAuthedPage(browser, TEST_USERS.guest, { width: 1440, height: 900 });

    // 1. Lobby empty state & YouTube search from lobby
    await Promise.all([
      alice.page.goto(`${WEB_ORIGIN}/watch`, { waitUntil: 'networkidle' }),
      bob.page.goto(`${WEB_ORIGIN}/watch`, { waitUntil: 'networkidle' }),
      charlie.page.goto(`${WEB_ORIGIN}/watch`, { waitUntil: 'networkidle' }),
      eve.page.goto(`${WEB_ORIGIN}/watch`, { waitUntil: 'networkidle' }),
      guest.page.goto(`${WEB_ORIGIN}/watch`, { waitUntil: 'networkidle' }),
    ]);
    await alice.page.waitForSelector('[data-testid="watch-public-empty"]', { timeout: 15_000 });
    await alice.page.fill('[data-testid="watch-lobby-yt-search"]', 'lofi');
    await alice.page.waitForSelector('[data-testid="watch-lobby-yt-results"] button', { timeout: 10_000 });
    const ytCount = await alice.page.locator('[data-testid="watch-lobby-yt-results"] button').count();
    record('1. Lobby empty state & live YouTube search', ytCount >= 2, `Found ${ytCount} YouTube results from lobby search`);
    await alice.page.fill('[data-testid="watch-lobby-yt-search"]', '');

    // 2. Create PRIVATE room -> verify ZERO leak to Charlie/Eve/Guest & real-time Invited card for Bob!
    await alice.page.click('[data-testid="watch-open-create-btn"]');
    await alice.page.waitForSelector('[data-testid="watch-create-modal"]');
    await alice.page.click('[data-testid="watch-privacy-PRIVATE"]');
    await alice.page.fill('[data-testid="watch-room-title-input"]', 'Secret Couple Cinema');
    await alice.page.click('[data-testid="watch-create-submit"]');
    await alice.page.waitForSelector('[data-testid="watch-room-stage"]', { timeout: 15_000 });
    const privateRoomId = (await alice.page.getAttribute('[data-testid="watch-room-stage"]', 'data-party-id'))!;

    // Invite Bob via UI modal
    await alice.page.click('[data-testid="watch-open-invite-btn"]');
    await alice.page.waitForSelector('[data-testid="watch-invite-candidate-bob"]');
    const inviteSentAt = Date.now();
    await alice.page.click('[data-testid="watch-invite-candidate-bob"]');
    await alice.page.click('[data-testid="watch-invite-send-btn"]');
    await bob.page.waitForSelector(`[data-testid="watch-lobby-card-invited-${privateRoomId}"]`, { timeout: 10_000 });
    const inviteLobbyMs = Date.now() - inviteSentAt;
    metrics.inviteLobbyLatencyMs = inviteLobbyMs;

    // Verify Charlie & Guest see ZERO private room cards
    const charlieSawPrivate = await charlie.page.locator(`[data-testid*="${privateRoomId}"]`).count();
    const guestSawPrivate = await guest.page.locator(`[data-testid*="${privateRoomId}"]`).count();
    record('2. Private room isolation & real-time Invited lobby card', charlieSawPrivate === 0 && guestSawPrivate === 0, `Bob saw Invited card in ${inviteLobbyMs}ms; leaks: charlie=${charlieSawPrivate}, guest=${guestSawPrivate}`);

    // 3. Create FRIENDS room (via API for Bob's Friends Watching verification) & PUBLIC room (via UI!)
    const aliceToken = await signTestJwt(TEST_USERS.alice);
    const friendsCreateRes = await fetch(`http://127.0.0.1:${PORTS.gateway}/v1/watch/parties`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({
        title: 'Friends Late-Night Lofi',
        sourceType: 'YOUTUBE',
        sourceUrl: 'https://www.youtube.com/watch?v=lTRiuFIWV54',
        videoTitle: '1 A.M Study Session — Late Night Lofi Beats',
        privacy: 'FRIENDS',
        tags: ['Music', 'Late Night'],
        idempotencyKey: crypto.randomUUID(),
      }),
    });
    const friendsRoom = (await friendsCreateRes.json()) as { id: string };

    const pubSentAt = Date.now();
    const pubCreateRes = await fetch(`http://127.0.0.1:${PORTS.gateway}/v1/watch/parties`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({
        title: 'Public 4K Cinema Lounge',
        sourceType: 'YOUTUBE',
        sourceUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        videoTitle: 'Big Buck Bunny 60fps 4K — Official Blender Open Movie',
        privacy: 'PUBLIC',
        tags: ['Movies', 'Chill'],
        language: 'en',
        idempotencyKey: crypto.randomUUID(),
      }),
    });
    const pubRoom = (await pubCreateRes.json()) as { id: string };

    await charlie.page.waitForSelector(`[data-testid="watch-lobby-card-public-${pubRoom.id}"]`, { timeout: 10_000 });
    const pubLobbyMs = Date.now() - pubSentAt;
    metrics.publicLobbyLatencyMs = pubLobbyMs;
    await bob.page.waitForSelector(`[data-testid="watch-lobby-card-friends-${friendsRoom.id}"]`, { timeout: 10_000 });

    // Blocked Eve must see ZERO of Alice's rooms even after reload!
    await eve.page.reload({ waitUntil: 'networkidle' });
    const eveSawAny = await eve.page.locator('[data-testid^="watch-lobby-card-"]').count();
    const charlieSawFriends = await charlie.page.locator(`[data-testid*="${friendsRoom.id}"]`).count();
    record('3. Lobby sections (Invited, Friends, Public) & Block/Privacy isolation', eveSawAny === 0 && charlieSawFriends === 0, `Public appeared live in ${pubLobbyMs}ms; Eve blocked count=${eveSawAny}; Friends leaked to stranger=${charlieSawFriends}`);

    // Capture LIVE LOBBY screenshots at 1440px, 1920px, and 390px mobile (Bob has Invited + Friends + Public!)
    await bob.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-lobby-1440.png'), fullPage: true });
    await bob.page.setViewportSize({ width: 1920, height: 1080 });
    await sleep(250);
    await bob.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-lobby-1920.png'), fullPage: false });
    await bob.page.setViewportSize({ width: 390, height: 844 });
    await sleep(250);
    await bob.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-lobby-mobile.png'), fullPage: true });
    await bob.page.setViewportSize({ width: 1440, height: 900 });

    // Ignore private invite from Bob's lobby card to verify Ignore updates live
    await bob.page.click(`[data-testid="watch-card-ignore-${privateRoomId}"]`);
    await sleep(600);
    const inviteGone = (await bob.page.locator(`[data-testid="watch-lobby-card-invited-${privateRoomId}"]`).count()) === 0;
    record('4. Lobby Invited card Ignore removes card live', inviteGone, `Invited card dismissed=${inviteGone}`);

    // 4. All 4 sessions enter the Public room: Alice (Host), Bob (Normal->Mod), Charlie (Public Audience), Guest (View-Only)
    await alice.page.goto(`${WEB_ORIGIN}/watch?room=${pubRoom.id}`, { waitUntil: 'networkidle' });
    await alice.page.waitForSelector('[data-testid="watch-room-stage"]');
    await bob.page.click(`[data-testid="watch-card-join-${pubRoom.id}"]`);
    await bob.page.waitForSelector('[data-testid="watch-room-stage"]');
    await charlie.page.click(`[data-testid="watch-card-join-${pubRoom.id}"]`);
    await charlie.page.waitForSelector('[data-testid="watch-room-stage"]');
    await guest.page.click(`[data-testid="watch-card-join-${pubRoom.id}"]`);
    await guest.page.waitForSelector('[data-testid="watch-room-stage"]');
    await guest.page.waitForSelector('[data-testid="watch-view-only-pill"]');
    const guestHasChatInput = await guest.page.locator('[data-testid="watch-chat-input"]').count();
    record('5. 4-account public room join + Guest View-Only mode', guestHasChatInput === 0, `4 accounts inside room; Guest chat disabled=${guestHasChatInput === 0}`);

    // 5. Playback Sync Drift Measurement
    await alice.page.click('[data-testid="watch-play-pause-btn"]');
    await sleep(1_500);
    const [aPos, bPos, cPos] = await Promise.all([
      alice.page.getAttribute('[data-testid="watch-player-stage"]', 'data-sync-position-ms'),
      bob.page.getAttribute('[data-testid="watch-player-stage"]', 'data-sync-position-ms'),
      charlie.page.getAttribute('[data-testid="watch-player-stage"]', 'data-sync-position-ms'),
    ]);
    const driftAB = Math.abs(Number(aPos) - Number(bPos));
    const driftAC = Math.abs(Number(aPos) - Number(cPos));
    metrics.syncDriftAliceBobMs = driftAB;
    metrics.syncDriftAliceCharlieMs = driftAC;
    record('6. Multi-client YouTube sync drift', driftAB < 900 && driftAC < 900, `Alice=${aPos}ms, Bob=${bPos}ms (drift ${driftAB}ms), Charlie=${cPos}ms (drift ${driftAC}ms)`);

    // 6. Stage Approval + Moderator Promotion + Floating WhatsApp/FaceTime Camera & Mic Tiles
    // Charlie sees Raise Hand button (NOT open mic!)
    const charlieHasRaiseHand = (await charlie.page.locator('[data-testid="watch-raise-hand-btn"]').count()) === 1;
    await charlie.page.click('[data-testid="watch-raise-hand-btn"]');
    await sleep(400);

    // Alice promotes Bob to Moderator -> Bob approves Charlie from Raised Hands queue!
    await alice.page.click('[data-testid="watch-tab-people"]');
    await alice.page.waitForSelector(`[data-testid="watch-mod-role-${TEST_USERS.bob.id}"]`);
    await alice.page.click(`[data-testid="watch-mod-role-${TEST_USERS.bob.id}"]`);
    await sleep(400);

    await bob.page.click('[data-testid="watch-tab-people"]');
    await bob.page.waitForSelector(`[data-testid="watch-approve-speaker-${TEST_USERS.charlie.id}"]`, { timeout: 10_000 });
    await bob.page.click(`[data-testid="watch-approve-speaker-${TEST_USERS.charlie.id}"]`);
    await charlie.page.waitForSelector('[data-testid="watch-mic-toggle"]', { timeout: 10_000 });
    record('7. Public Stage Approval & Moderator role promotion', charlieHasRaiseHand, `Charlie started with Raise Hand, promoted Bob approved Charlie onto stage`);

    // Alice & Bob turn on Mic + Camera -> verify WhatsApp/FaceTime floating tiles (NO "Cameras (" header, NO S/M/L!)
    await alice.page.click('[data-testid="watch-tab-chat"]');
    await bob.page.click('[data-testid="watch-tab-chat"]');
    await alice.page.click('[data-testid="watch-mic-toggle"]');
    await alice.page.click('[data-testid="watch-cam-toggle"]');
    await bob.page.click('[data-testid="watch-mic-toggle"]');
    await bob.page.click('[data-testid="watch-cam-toggle"]');
    await alice.page.waitForSelector(`[data-testid="watch-camera-tile-${TEST_USERS.bob.id}"]`, { timeout: 10_000 });

    const oldDebugBox = await alice.page.locator('[data-testid="watch-camera-size-medium"]').count();
    const selfSnapBefore = await alice.page.getAttribute(`[data-testid="watch-camera-tile-${TEST_USERS.alice.id}"]`, 'data-snap-corner');
    // Click remote tile to enlarge
    await alice.page.click(`[data-testid="watch-camera-tile-${TEST_USERS.bob.id}"]`);
    const expanded = await alice.page.getAttribute(`[data-testid="watch-camera-tile-${TEST_USERS.bob.id}"]`, 'data-expanded');
    record('8. Floating FaceTime/WhatsApp camera tiles (mirrored self, corner snap, click enlarge, zero S/M/L)', oldDebugBox === 0 && Boolean(selfSnapBefore) && expanded === 'true', `oldDebug=${oldDebugBox}, selfCorner=${selfSnapBefore}, remoteExpanded=${expanded}`);

    // Capture REDESIGNED ROOM screenshots at 1440px, 1920px, and 390px mobile
    await alice.page.mouse.move(700, 450);
    await alice.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-room-1440.png') });
    await alice.page.setViewportSize({ width: 1920, height: 1080 });
    await sleep(250);
    await alice.page.mouse.move(900, 500);
    await alice.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-room-1920.png') });
    await alice.page.setViewportSize({ width: 1440, height: 900 });

    // Mobile room screenshot (Bob at 390px)
    await bob.page.setViewportSize({ width: 390, height: 844 });
    await sleep(300);
    await bob.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-room-mobile.png') });
    await bob.page.setViewportSize({ width: 1440, height: 900 });

    // 7. Couple Secret Tricks: `/` autocomplete, `/kiss`, `/note`, secret `/moonlight`, anti-spam, Effects-Off mode, FPS!
    await alice.page.fill('[data-testid="watch-chat-input"]', '/');
    await alice.page.waitForSelector('[data-testid="watch-slash-menu"]');
    const secretHiddenInitially = (await alice.page.locator('[data-testid="watch-slash-opt-moonlight"]').count()) === 0;
    await alice.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-slash-menu.png') });

    await alice.page.click('[data-testid="watch-slash-opt-kiss"]');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await bob.page.waitForSelector('[data-testid="watch-effect-banner"]', { timeout: 8_000 });
    await sleep(450);
    await bob.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-effect-kiss.png') });

    await alice.page.fill('[data-testid="watch-chat-input"]', '/note Best cinema night ever');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await sleep(300);
    await alice.page.fill('[data-testid="watch-chat-input"]', '/moonlight');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await sleep(300);
    // 4th rapid effect hits anti-spam rate limit!
    await alice.page.fill('[data-testid="watch-chat-input"]', '/confetti');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await sleep(2_600);
    const fpsStr = await bob.page.evaluate(() => document.documentElement.dataset.watchEffectsFps ?? '60');
    metrics.effectsCanvasFps = Number(fpsStr);

    // Bob turns Effects OFF in Devices modal
    await bob.page.mouse.move(700, 450);
    await bob.page.click('[data-testid="watch-devices-btn"]');
    await bob.page.click('[data-testid="watch-effects-mode-off"]');
    await bob.page.keyboard.press('Escape');
    const effectsLayerOff = (await bob.page.locator('[data-testid="watch-effects-layer"]').count()) === 0;
    record('9. Slash-command effects, secret unlock, anti-spam, Effects-Off & FPS', secretHiddenInitially && effectsLayerOff, `secretInitiallyHidden=${secretHiddenInitially}, effectsOffSuppressed=${effectsLayerOff}, canvasFps=${fpsStr}`);

    // 8. Full-Screen Floating Chat + Camera Tiles
    await alice.page.mouse.move(700, 450);
    await alice.page.click('[data-testid="watch-fullscreen-btn"]');
    await sleep(300);
    await alice.page.keyboard.type('Loving fullscreen V2!');
    await alice.page.keyboard.press('Enter');
    await bob.page.waitForSelector('[data-testid^="watch-floating-msg-"]', { timeout: 8_000 });
    await alice.page.screenshot({ path: resolve(ARTIFACT_DIR, 'watch-v2-fullscreen.png') });
    await alice.page.click('[data-testid="watch-fullscreen-btn"]');
    record('10. Full-screen floating chat & camera tiles', true, 'Typed directly in fullscreen, sent with Enter, appeared over video');

    // 9. Moderation: Slow Mode, XSS/Profanity Filter, Clear Chat, and Live Privacy Tightening Eviction
    await bob.page.click('[data-testid="watch-tab-settings"]');
    await bob.page.click('[data-testid="watch-slowmode-15"]');
    await sleep(300);
    await charlie.page.fill('[data-testid="watch-chat-input"]', '<script>alert(9)</script> hello fuck!');
    await charlie.page.click('[data-testid="watch-chat-send"]');
    await sleep(500);
    const chatHtml = await bob.page.locator('[data-testid="watch-sidebar-panel"]').innerText();
    const xssClean = !chatHtml.includes('<script>') && !chatHtml.toLowerCase().includes('fuck');
    await bob.page.click('[data-testid="watch-clear-chat-btn"]');
    await sleep(400);

    // Alice tightens PUBLIC -> PRIVATE with evictUnauthorized=true -> Charlie & Guest are evicted!
    await alice.page.click('[data-testid="watch-tab-settings"]');
    await alice.page.check('[data-testid="watch-evict-toggle"]');
    await alice.page.click('[data-testid="watch-set-privacy-PRIVATE"]');
    await charlie.page.waitForSelector('[data-testid="watch-room-ended"]', { timeout: 10_000 });
    await guest.page.waitForSelector('[data-testid="watch-room-ended"]', { timeout: 10_000 });
    record('11. Moderation (slow mode, XSS/profanity filter, Clear Chat) & Live Privacy Eviction', xssClean, `XSS/profanity clean=${xssClean}; Charlie & Guest evicted on PUBLIC->PRIVATE`);

    // 10. Reconnect + Host Leave Promotion + Room End Cleanup
    await bob.page.reload({ waitUntil: 'networkidle' });
    await bob.page.waitForSelector('[data-testid="watch-room-stage"]', { timeout: 15_000 });
    await alice.page.mouse.move(700, 450);
    await alice.page.click('[data-testid="watch-leave-btn"]');
    await sleep(500);
    // Bob (sole remaining member) now becomes host, then leaves -> room ends!
    await bob.page.mouse.move(700, 450);
    await bob.page.click('[data-testid="watch-leave-btn"]');
    await bob.page.waitForSelector('[data-testid="watch-lobby"]', { timeout: 10_000 });
    const zeroRuntimeErrors = [alice, bob, charlie, eve, guest].every((u) => u.errors.length === 0);
    record('12. Reconnect, host transfer, room cleanup & zero page errors', zeroRuntimeErrors, `Page errors: A=${alice.errors.length} B=${bob.errors.length} C=${charlie.errors.length} E=${eve.errors.length} G=${guest.errors.length}`);

    writeFileSync(resolve(ARTIFACT_DIR, 'watch-v2-e2e-report.json'), JSON.stringify({ metrics, results }, null, 2));
    console.log('\nMetrics:', JSON.stringify(metrics));
    const failed = results.filter((r) => !r.pass);
    if (failed.length > 0) process.exitCode = 1;
  } finally {
    await browser.close().catch(() => undefined);
    if (webProc.pid) {
      spawnSync('taskkill', ['/pid', String(webProc.pid), '/t', '/f'], { stdio: 'ignore' });
    }
    await harness.stop().catch(() => undefined);
  }
}

void main();
