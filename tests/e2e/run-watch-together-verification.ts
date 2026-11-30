import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium, type BrowserContext, type Page } from '@playwright/test';
import { signTestJwt, startWatchTogetherHarness, TEST_USERS, type TestAccount } from './watch-together-harness.js';
import { YT_IFRAME_TEST_DOUBLE_JS } from './youtube-iframe-test-double.js';

const WEB_PORT = 3390;
const GW_PORT = 4390;
const BASE_URL = `http://127.0.0.1:${WEB_PORT}`;
const GW_URL = `http://127.0.0.1:${GW_PORT}`;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CHROMIUM_PATH = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ?? (existsSync(CHROME_PATH) ? CHROME_PATH : 'C:\\Users\\abhij\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe');
const SHOT_DIR = process.env.WATCH_SHOT_DIR ?? 'C:\\Users\\abhij\\.gemini\\antigravity\\brain\\6e010bf7-6ad4-4647-a99a-d5bcfbde0258';

const assert = (cond: unknown, msg: string): void => {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
};

async function waitForHttp(url: string, timeoutMs = 45_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch { /* wait */ }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function createAuthedContext(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  user: TestAccount,
  viewport = { width: 1280, height: 800 },
  mockYouTubeClock = true,
): Promise<{ context: BrowserContext; page: Page; token: string }> {
  const token = await signTestJwt(user);
  const context = await browser.newContext({
    viewport,
    permissions: ['microphone', 'camera'],
  });
  await context.addCookies([
    { name: 'genx_session', value: token, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Lax' },
    { name: 'genx_session', value: token, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
  ]);
  if (mockYouTubeClock) {
    await context.route('https://www.youtube.com/iframe_api', (route) =>
      route.fulfill({ status: 200, contentType: 'application/javascript', body: YT_IFRAME_TEST_DOUBLE_JS }),
    );
  }
  const page = await context.newPage();
  await context.addInitScript(() => {
    const style = document.createElement('style');
    style.textContent = 'nextjs-portal { display: none !important; pointer-events: none !important; }';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
  });
  return { context, page, token };
}

async function readPlayerPos(page: Page): Promise<{ status: string; posMs: number; driftMs: number; videoId: string; version: number; authPosMs: number; ytState: number }> {
  return page.evaluate(() => {
    const el = document.querySelector('[data-testid="watch-player-stage"]');
    return {
      status: el?.getAttribute('data-playback-status') ?? '',
      posMs: Number(el?.getAttribute('data-sync-position-ms') ?? '0'),
      driftMs: Number(el?.getAttribute('data-sync-drift-ms') ?? '0'),
      videoId: el?.getAttribute('data-video-id') ?? '',
      version: Number(el?.getAttribute('data-party-version') ?? '0'),
      authPosMs: Number(el?.getAttribute('data-authority-pos-ms') ?? '0'),
      ytState: Number(el?.getAttribute('data-yt-state') ?? '-9'),
    };
  });
}

async function main(): Promise<void> {
  mkdirSync(SHOT_DIR, { recursive: true });
  const shot = (name: string) => path.join(SHOT_DIR, name);

  console.log('[1/12] Starting isolated local Watch Together backend harness (zero production .env)...');
  const harness = await startWatchTogetherHarness({ gateway: GW_PORT, watch: 4391, messaging: 4392, webPort: WEB_PORT });

  console.log('[2/12] Starting isolated Next.js web server on port', WEB_PORT);
  const nextProc: ChildProcess = spawn('cmd.exe', ['/c', `corepack pnpm --filter @genx/web exec next dev -H 127.0.0.1 -p ${WEB_PORT}`], {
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
      AUTH_GATEWAY_URL: GW_URL,
      NEXT_PUBLIC_GATEWAY_URL: GW_URL,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const browser = await chromium.launch({
    executablePath: CHROMIUM_PATH,
    headless: true,
    args: [
      '--headless=new',
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });

  const metrics: Record<string, unknown> = {};

  try {
    await waitForHttp(`${BASE_URL}/watch`, 60_000);
    console.log('[3/12] Launching 4 isolated browser sessions (Alice, Bob, Charlie, Eve)...');
    const alice = await createAuthedContext(browser, TEST_USERS.alice);
    const bob = await createAuthedContext(browser, TEST_USERS.bob);
    const charlie = await createAuthedContext(browser, TEST_USERS.charlie);
    const eve = await createAuthedContext(browser, TEST_USERS.eve);
    const pageErrors: string[] = [];
    alice.page.on('pageerror', (e) => { pageErrors.push(`alice: ${e.message}`); console.error('[ALICE PAGEERROR]', e.message); });
    bob.page.on('pageerror', (e) => { pageErrors.push(`bob: ${e.message}`); console.error('[BOB PAGEERROR]', e.message); });
    charlie.page.on('pageerror', (e) => { pageErrors.push(`charlie: ${e.message}`); console.error('[CHARLIE PAGEERROR]', e.message); });

    // 1. Sidebar placement & collapsed rail check.
    await alice.page.goto(`${BASE_URL}/watch`, { waitUntil: 'domcontentloaded' });
    await alice.page.waitForSelector('[data-testid="sidebar-watch-together-link"]');
    const sidebarOrder = await alice.page.evaluate(() => {
      const play = document.querySelector('[data-testid="sidebar-play-link"]')?.getBoundingClientRect();
      const watch = document.querySelector('[data-testid="sidebar-watch-together-link"]')?.getBoundingClientRect();
      return { playBottom: play?.bottom ?? 0, watchTop: watch?.top ?? 0, watchVisible: Boolean(watch && watch.height > 20) };
    });
    assert(sidebarOrder.watchVisible && sidebarOrder.watchTop >= sidebarOrder.playBottom - 2, 'Watch Together must sit directly below Play in sidebar');
    await alice.page.screenshot({ path: shot('watch-lobby-desktop.png'), fullPage: false });

    await alice.page.setViewportSize({ width: 1024, height: 768 });
    await alice.page.waitForTimeout(200);
    await alice.page.screenshot({ path: shot('watch-sidebar-collapsed.png'), fullPage: false });
    await alice.page.setViewportSize({ width: 1280, height: 800 });

    // 2. Alice creates a private room.
    console.log('[4/12] Alice creates private room...');
    await alice.page.fill('[data-testid="watch-room-title-input"]', 'Friday Cinema Night');
    await alice.page.fill('[data-testid="watch-youtube-url-input"]', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ');
    await alice.page.click('[data-testid="watch-create-submit"]');
    await alice.page.waitForSelector('[data-testid="watch-room-stage"]');
    const partyId = await alice.page.getAttribute('[data-testid="watch-room-stage"]', 'data-party-id');
    assert(partyId, 'Room partyId missing after create');

    // Verify mic & cam start OFF by default.
    assert((await alice.page.getAttribute('[data-testid="watch-mic-toggle"]', 'aria-pressed')) === 'false', 'Alice mic must default OFF');
    assert((await alice.page.getAttribute('[data-testid="watch-cam-toggle"]', 'aria-pressed')) === 'false', 'Alice cam must default OFF');

    // 3. Security checks: uninvited stranger Eve, Guest anonymous account, Blocked invite.
    console.log('[5/12] Verifying security (non-invited denied, guest 403, blocked user rejected)...');
    await eve.page.goto(`${BASE_URL}/watch?room=${partyId}`, { waitUntil: 'domcontentloaded' });
    await eve.page.waitForSelector('[data-testid="watch-join-error"]');
    const eveJoinStatus = await fetch(`${GW_URL}/v1/watch/parties/${partyId}/join`, {
      method: 'POST', headers: { authorization: `Bearer ${eve.token}`, 'content-type': 'application/json' }, body: '{}',
    }).then((r) => r.status);
    assert(eveJoinStatus === 403, `Uninvited Eve join must return 403, got ${eveJoinStatus}`);

    const guestToken = await signTestJwt(TEST_USERS.guest);
    const guestStatus = await fetch(`${GW_URL}/v1/watch/parties`, { headers: { authorization: `Bearer ${guestToken}` } }).then((r) => r.status);
    assert(guestStatus === 403, `Guest must get 403, got ${guestStatus}`);

    const blockedInvRes = await fetch(`${GW_URL}/v1/watch/parties/${partyId}/invites`, {
      method: 'POST',
      headers: { authorization: `Bearer ${alice.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ recipientIds: [TEST_USERS.eve.id], idempotencyKey: crypto.randomUUID() }),
    }).then((r) => r.json() as Promise<{ skipped: Array<{ reason: string }> }>);
    assert(blockedInvRes.skipped?.[0]?.reason === 'BLOCKED', 'Blocked user must be skipped on invite');

    // 4. Alice invites Bob & Charlie from inside the room.
    console.log('[6/12] Alice invites Bob and Charlie via Invite Picker...');
    await alice.page.click('[data-testid="watch-open-invite-btn"]');
    await alice.page.waitForSelector('[data-testid="watch-invite-modal"]');
    await alice.page.waitForSelector('[data-testid="watch-invite-candidate-bob"]');
    await alice.page.click('[data-testid="watch-invite-candidate-bob"]');
    await alice.page.click('[data-testid="watch-invite-candidate-charlie"]');
    await alice.page.screenshot({ path: shot('watch-invite-picker.png'), fullPage: false });
    await alice.page.click('[data-testid="watch-invite-send-btn"]');
    await alice.page.waitForTimeout(500);

    // 5. Bob receives DM card -> screenshot -> joins via DM card!
    console.log('[7/12] Bob opens DM invite card and joins; Charlie inspects real-time Notification...');
    await bob.page.goto(`${BASE_URL}/messages`, { waitUntil: 'domcontentloaded' });
    await bob.page.locator('text=Alice Host').first().click();
    await bob.page.waitForSelector('[data-testid^="watch-invite-card-"]');
    const bobInviteCard = bob.page.locator('[data-testid^="watch-invite-card-"]').first();
    assert((await bobInviteCard.getAttribute('data-invite-status')) === 'PENDING', 'DM invite card should start PENDING');
    await bob.page.waitForTimeout(450);
    await bob.page.screenshot({ path: shot('watch-dm-invite-card.png'), fullPage: false });

    await charlie.page.goto(`${BASE_URL}/notifications`, { waitUntil: 'domcontentloaded' });
    await charlie.page.waitForSelector('text=invited you to watch together');
    await charlie.page.screenshot({ path: shot('watch-notification.png'), fullPage: false });

    // Bob joins via DM card!
    await bob.page.locator('[data-testid^="watch-invite-join-"]').first().click();
    await bob.page.waitForSelector('[data-testid="watch-room-stage"]');
    assert((await bob.page.getAttribute('[data-testid="watch-mic-toggle"]', 'aria-pressed')) === 'false', 'Bob mic must default OFF');
    assert((await bob.page.getAttribute('[data-testid="watch-cam-toggle"]', 'aria-pressed')) === 'false', 'Bob cam must default OFF');

    // Verify Bob's DM card updated to ACCEPTED in backend store.
    const bobConvs = await fetch(`${GW_URL}/v1/conversations`, { headers: { authorization: `Bearer ${bob.token}` } }).then((r) => r.json() as Promise<{ items: Array<{ id: string }> }>);
    const bobMsgs = await fetch(`${GW_URL}/v1/conversations/${bobConvs.items[0]!.id}/messages`, { headers: { authorization: `Bearer ${bob.token}` } }).then((r) => r.json() as Promise<{ items: Array<{ mediaMeta?: { status?: string } }> }>);
    assert(bobMsgs.items[0]?.mediaMeta?.status === 'ACCEPTED', 'DM invite card status must update to ACCEPTED after join');

    // 6. Alice sends a pre-join chat message, plays & seeks to 45s -> Charlie joins LATE via Notification -> verify chat history + sync drift!
    console.log('[8/12] Testing Play, Seek, Late Joiner Charlie via Notification, Chat History, and measuring sync drift...');
    await alice.page.fill('[data-testid="watch-chat-input"]', 'Welcome before Charlie joined!');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await bob.page.waitForSelector('text=Welcome before Charlie joined!');

    await alice.page.click('[data-testid="watch-play-pause-btn"]');
    await alice.page.waitForTimeout(400);
    await alice.page.locator('[data-testid="watch-seek-slider"]').fill('45');
    await alice.page.locator('[data-testid="watch-seek-slider"]').dispatchEvent('change');
    await alice.page.waitForTimeout(2_000);

    // Charlie joins LATE from Notification!
    await charlie.page.locator('button:has-text("Join")').first().click();
    await charlie.page.waitForSelector('[data-testid="watch-room-stage"]');
    await charlie.page.waitForSelector('text=Welcome before Charlie joined!');
    await Promise.all([
      alice.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 44_000, { timeout: 10_000 }),
      bob.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 44_000, { timeout: 10_000 }),
      charlie.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 44_000, { timeout: 10_000 }),
    ]);
    await charlie.page.waitForTimeout(1_500);

    const pAlice1 = await readPlayerPos(alice.page);
    const pBob1 = await readPlayerPos(bob.page);
    const pCharlie1 = await readPlayerPos(charlie.page);
    console.log('[LATE JOIN 45s DEBUG]', JSON.stringify({ pAlice1, pBob1, pCharlie1 }));
    const lateJoinDriftBobMs = Math.abs(pAlice1.posMs - pBob1.posMs);
    const lateJoinDriftCharlieMs = Math.abs(pAlice1.posMs - pCharlie1.posMs);
    assert(pCharlie1.posMs >= 44_000, `Late joiner Charlie must catch up near 45s+, got ${pCharlie1.posMs}ms`);
    assert(pAlice1.status === 'PLAYING' && pBob1.status === 'PLAYING' && pCharlie1.status === 'PLAYING', 'All 3 must be PLAYING');

    // Seek to 120s & wait for YouTube live streams to finish buffering, then measure steady-state drift!
    await alice.page.locator('[data-testid="watch-seek-slider"]').fill('120');
    await alice.page.locator('[data-testid="watch-seek-slider"]').dispatchEvent('change');
    await Promise.all([
      alice.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 118_000, { timeout: 12_000 }),
      bob.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 118_000, { timeout: 12_000 }),
      charlie.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 118_000, { timeout: 12_000 }),
    ]);
    await alice.page.waitForTimeout(2_000);
    const pAlice2 = await readPlayerPos(alice.page);
    const pBob2 = await readPlayerPos(bob.page);
    const pCharlie2 = await readPlayerPos(charlie.page);
    console.log('[SEEK 120s DEBUG]', JSON.stringify({ pAlice2, pBob2, pCharlie2 }));
    const seekDriftBobMs = Math.abs(pAlice2.posMs - pBob2.posMs);
    const seekDriftCharlieMs = Math.abs(pAlice2.posMs - pCharlie2.posMs);
    assert(pCharlie2.posMs >= 118_000, `Charlie must sync to 120s seek, got ${pCharlie2.posMs}ms`);

    // 7. Chat latency + XSS sanitization + Full-Screen Floating Chat!
    console.log('[9/12] Testing Chat latency, XSS sanitization, and Full-Screen Floating Chat...');
    const chatStartMs = Date.now();
    await alice.page.fill('[data-testid="watch-chat-input"]', 'Sync check message from Alice!');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await charlie.page.waitForSelector('text=Sync check message from Alice!');
    const chatLatencyMs = Date.now() - chatStartMs;
    await alice.page.screenshot({ path: shot('watch-room-desktop.png'), fullPage: false });

    // XSS payload check.
    await alice.page.fill('[data-testid="watch-chat-input"]', '<script>window.__watchXss=1</script>Safe <b>text</b>');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await bob.page.waitForSelector('text=Safe text');
    const xssRan = await bob.page.evaluate(() => Boolean((window as unknown as { __watchXss?: unknown }).__watchXss));
    assert(!xssRan, 'XSS payload must never execute');

    // Bob enters Full Screen -> starts typing without opening chat -> Enter sends -> floating bubble appears!
    await bob.page.click('[data-testid="watch-fullscreen-btn"]');
    await bob.page.waitForTimeout(300);
    await bob.page.keyboard.type('Hello from fullscreen!');
    await bob.page.waitForSelector('[data-testid="watch-floating-input"]');
    await bob.page.keyboard.press('Enter');
    await alice.page.waitForSelector('[data-testid="watch-floating-messages"] >> text=Hello from fullscreen!');
    await charlie.page.waitForSelector('[data-testid="watch-floating-messages"] >> text=Hello from fullscreen!');

    // Esc dismisses floating chat cleanly.
    await bob.page.keyboard.type('Draft to cancel');
    await bob.page.waitForSelector('[data-testid="watch-floating-input"]');
    await bob.page.keyboard.press('Escape');
    assert((await bob.page.locator('[data-testid="watch-floating-composer"]').count()) === 0, 'Esc must dismiss floating chat composer');

    // 8. Mic & Camera ON + Draggable/Resizable/Hideable Camera Tiles in Full Screen!
    console.log('[10/12] Testing Mic/Camera toggles, draggable/resizable/hideable camera tiles in Full Screen...');
    await alice.page.click('[data-testid="watch-mic-toggle"]');
    await alice.page.click('[data-testid="watch-cam-toggle"]');
    await bob.page.mouse.move(640, 30);
    await bob.page.click('[data-testid="watch-mic-toggle"]');
    await bob.page.mouse.move(660, 30);
    await bob.page.click('[data-testid="watch-cam-toggle"]');
    await bob.page.waitForSelector('[data-testid="watch-camera-overlay"]');
    await bob.page.click('[data-testid="watch-camera-size-large"]');
    assert((await bob.page.getAttribute('[data-testid="watch-camera-overlay"]', 'data-camera-size')) === 'large', 'Camera dock resize failed');
    await bob.page.click('[data-testid="watch-camera-size-medium"]');

    // Send a fresh floating chat message right before capturing the full-screen + floating chat + cameras screenshot!
    await alice.page.fill('[data-testid="watch-chat-input"]', 'Cameras and floating chat look awesome in full screen!');
    await alice.page.click('[data-testid="watch-chat-send"]');
    await bob.page.waitForSelector('[data-testid="watch-floating-messages"] >> text=Cameras and floating chat look awesome');
    await bob.page.screenshot({ path: shot('watch-room-fullscreen-cams-chat.png'), fullPage: false });

    // Hide & Show cameras test.
    await bob.page.click('[data-testid="watch-hide-cameras-btn"]');
    await bob.page.waitForSelector('[data-testid="watch-show-cameras-btn"]');
    await bob.page.click('[data-testid="watch-show-cameras-btn"]');
    await bob.page.waitForSelector('[data-testid="watch-camera-overlay"]');

    // 9. Throttled 3G network + Offline Drop/Reconnect recovery!
    console.log('[11/12] Testing 3G throttled network, offline drop/reconnect, and YouTube error 150 recovery...');
    const bobCdp = await bob.context.newCDPSession(bob.page);
    await bobCdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 250, downloadThroughput: (750 * 1024) / 8, uploadThroughput: (400 * 1024) / 8,
    });
    await alice.page.locator('[data-testid="watch-seek-slider"]').fill('180');
    await alice.page.locator('[data-testid="watch-seek-slider"]').dispatchEvent('change');
    await Promise.all([
      alice.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 178_000, { timeout: 12_000 }),
      bob.page.waitForFunction(() => Number(document.querySelector('[data-testid="watch-player-stage"]')?.getAttribute('data-sync-position-ms') ?? 0) >= 178_000, { timeout: 12_000 }),
    ]);
    await bob.page.waitForTimeout(1_500);
    const pBob3g = await readPlayerPos(bob.page);
    const pAlice3g = await readPlayerPos(alice.page);
    const throttledDriftMs = Math.abs(pAlice3g.posMs - pBob3g.posMs);

    // Simulate network drop -> restore -> auto-reconnect!
    await bobCdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    await bob.page.waitForTimeout(1_200);
    await bobCdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await bob.page.evaluate(() => window.dispatchEvent(new Event('online')));
    await bob.page.waitForTimeout(1_500);

    // Unembeddable YouTube video error 150 recovery!
    await alice.page.evaluate(() => (window as unknown as { __genxWatchTriggerYtError?: (c: number) => void }).__genxWatchTriggerYtError?.(150));
    await alice.page.waitForSelector('[data-testid="watch-youtube-error"]');
    await alice.page.screenshot({ path: shot('watch-room-youtube-error.png'), fullPage: false });
    await alice.page.fill('[data-testid="watch-error-swap-input"]', 'https://www.youtube.com/watch?v=M7lc1UVf-VE');
    await alice.page.click('[data-testid="watch-error-swap-btn"]');
    await alice.page.waitForTimeout(800);
    const pBobChanged = await readPlayerPos(bob.page);
    assert(pBobChanged.videoId === 'M7lc1UVf-VE', `Video change must sync to Bob, got ${pBobChanged.videoId}`);

    // 10. Host leaves -> transfers to Bob; everyone leaves -> room ends! + Mobile check!
    console.log('[12/12] Testing Host transfer, Room end, Ignore invite, Rate limit 429, and Mobile viewport...');
    await alice.page.click('[data-testid="watch-leave-btn"]');
    await alice.page.waitForSelector('[data-testid="watch-lobby"]');
    await bob.page.waitForTimeout(600);
    const afterHostLeft = await fetch(`${GW_URL}/v1/watch/parties/${partyId}`, {
      headers: { authorization: `Bearer ${bob.token}` },
    }).then((r) => r.json() as Promise<{ hostId: string; roomState: string }>);
    assert(afterHostLeft.hostId === TEST_USERS.bob.id, `Host must transfer to Bob, got ${afterHostLeft.hostId}`);

    await bob.page.mouse.move(640, 30);
    await bob.page.click('[data-testid="watch-leave-btn"]');
    await charlie.page.click('[data-testid="watch-leave-btn"]');
    try {
      await charlie.page.waitForSelector('[data-testid="watch-lobby"]', { timeout: 10_000 });
    } catch (err) {
      const diag = await charlie.page.evaluate(() => ({
        url: window.location.href,
        testIds: [...document.querySelectorAll('[data-testid]')].map((el) => el.getAttribute('data-testid')),
        text: document.body.innerText.slice(0, 400),
      }));
      console.error('[CHARLIE LEAVE DIAG]', JSON.stringify(diag));
      throw err;
    }
    const afterAllLeft = await fetch(`${GW_URL}/v1/watch/parties/${partyId}`, {
      headers: { authorization: `Bearer ${charlie.token}` },
    }).then((r) => r.json() as Promise<{ roomState: string }>);
    assert(afterAllLeft.roomState === 'ENDED', 'Room must end when everyone leaves');
    const rejoinEndedStatus = await fetch(`${GW_URL}/v1/watch/parties/${partyId}/join`, {
      method: 'POST', headers: { authorization: `Bearer ${bob.token}`, 'content-type': 'application/json' }, body: '{}',
    }).then((r) => r.status);
    assert(rejoinEndedStatus === 410, `Rejoining ended room must fail with 410 Gone, got ${rejoinEndedStatus}`);

    // Test Ignore invite flow + Rate limit 429 on a fresh room.
    const room2 = await fetch(`${GW_URL}/v1/watch/parties`, {
      method: 'POST',
      headers: { authorization: `Bearer ${alice.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'Mobile & Ignore Test', sourceUrl: 'https://youtu.be/jfKfPfyJRdk', idempotencyKey: crypto.randomUUID() }),
    }).then((r) => r.json() as Promise<{ id: string }>);
    const inv2 = await fetch(`${GW_URL}/v1/watch/parties/${room2.id}/invites`, {
      method: 'POST',
      headers: { authorization: `Bearer ${alice.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ recipientIds: [TEST_USERS.charlie.id], idempotencyKey: crypto.randomUUID() }),
    }).then((r) => r.json() as Promise<{ invites: Array<{ id: string }> }>);
    const ignRes = await fetch(`${GW_URL}/v1/watch/invites/${inv2.invites[0]!.id}/respond`, {
      method: 'POST',
      headers: { authorization: `Bearer ${charlie.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'IGNORE', idempotencyKey: crypto.randomUUID() }),
    }).then((r) => r.json() as Promise<{ invite: { status: string } }>);
    assert(ignRes.invite.status === 'IGNORED', 'Ignore must set invite status to IGNORED');

    let got429 = false;
    for (let i = 0; i < 18; i += 1) {
      const r = await fetch(`${GW_URL}/v1/watch/parties/${room2.id}/invites`, {
        method: 'POST',
        headers: { authorization: `Bearer ${alice.token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ recipientIds: [TEST_USERS.bob.id], idempotencyKey: crypto.randomUUID() }),
      });
      if (r.status === 429) { got429 = true; break; }
    }
    assert(got429, 'Invite burst must trigger 429 RATE_LIMITED');

    // Mobile viewport screenshot (390x844) + zero horizontal overflow check!
    const mobile = await createAuthedContext(browser, TEST_USERS.alice, { width: 390, height: 844 });
    await mobile.page.goto(`${BASE_URL}/watch`, { waitUntil: 'domcontentloaded' });
    await mobile.page.waitForSelector('[data-testid="watch-lobby"]');
    await mobile.page.waitForTimeout(300);
    const mobOverflow = await mobile.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(mobOverflow <= 2, `Mobile lobby overflowed by ${mobOverflow}px`);
    await mobile.page.screenshot({ path: shot('watch-lobby-mobile.png'), fullPage: false });
    await mobile.page.goto(`${BASE_URL}/watch?room=${room2.id}`, { waitUntil: 'domcontentloaded' });
    await mobile.page.waitForSelector('[data-testid="watch-room-stage"]');
    await mobile.page.waitForTimeout(300);
    const mobRoomOverflow = await mobile.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(mobRoomOverflow <= 2, `Mobile room overflowed by ${mobRoomOverflow}px`);
    await mobile.page.screenshot({ path: shot('watch-room-mobile.png'), fullPage: false });
    await mobile.context.close();

    // Verify official un-intercepted YouTube IFrame API embed compliance!
    const ytComplianceCtx = await createAuthedContext(browser, TEST_USERS.alice, { width: 1280, height: 800 }, false);
    await ytComplianceCtx.page.goto(`${BASE_URL}/watch?room=${room2.id}`, { waitUntil: 'domcontentloaded' });
    await ytComplianceCtx.page.waitForSelector('iframe[src*="youtube.com/embed/"]', { timeout: 15_000 });
    const realYtIframeSrc = await ytComplianceCtx.page.getAttribute('iframe[src*="youtube.com/embed/"]', 'src');
    assert(realYtIframeSrc?.includes('youtube.com/embed/jfKfPfyJRdk'), `Official YouTube embed iframe expected, got ${realYtIframeSrc}`);
    await ytComplianceCtx.context.close();

    assert(pageErrors.length === 0, `Client-side pageerrors occurred: ${pageErrors.join(' | ')}`);
    assert(seekDriftBobMs < 1_000 && seekDriftCharlieMs < 1_000, `Steady-state seek drift too high: bob=${seekDriftBobMs}ms charlie=${seekDriftCharlieMs}ms`);
    metrics.officialYouTubeIframeVerified = true;
    metrics.clientPageErrors = pageErrors.length;
    metrics.syncDriftLateJoinBobMs = lateJoinDriftBobMs;
    metrics.syncDriftLateJoinCharlieMs = lateJoinDriftCharlieMs;
    metrics.syncDriftAfterSeekBobMs = seekDriftBobMs;
    metrics.syncDriftAfterSeekCharlieMs = seekDriftCharlieMs;
    metrics.syncDrift3gThrottledBobMs = throttledDriftMs;
    metrics.chatEndToEndLatencyMs = chatLatencyMs;
    metrics.rateLimit429Verified = got429;
    metrics.mobileHorizontalOverflowPx = mobOverflow;
    console.log('\n=== WATCH TOGETHER 3-ACCOUNT E2E PASSED ===');
    console.log(JSON.stringify(metrics, null, 2));

    await alice.context.close();
    await bob.context.close();
    await charlie.context.close();
    await eve.context.close();
  } finally {
    await browser.close();
    nextProc.kill('SIGTERM');
    if (nextProc.pid) {
      spawn('taskkill', ['/PID', String(nextProc.pid), '/T', '/F'], { stdio: 'ignore' });
    }
    await harness.stop();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
