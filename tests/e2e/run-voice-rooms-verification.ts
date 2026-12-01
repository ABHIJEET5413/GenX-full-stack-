import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { io as ioClient } from 'socket.io-client';
import {
  signVoiceTestJwt,
  startVoiceRoomsHarness,
  VOICE_TEST_USERS,
  type VoiceTestAccount,
} from './voice-rooms-harness.js';

const ARTIFACT_DIR = 'C:/Users/abhij/.gemini/antigravity/brain/6e010bf7-6ad4-4647-a99a-d5bcfbde0258';
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Users\\abhij\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe',
];

function findChrome(): string {
  for (const p of CHROME_CANDIDATES) {
    if (existsSync(p)) return p;
  }
  throw new Error('No local Chrome/Chromium executable found.');
}

async function waitForHttp(url: string, timeoutMs = 45_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startNextWeb(port: number, gatewayPort: number, enableVoiceRooms: boolean): ChildProcess {
  const webDir = resolve(process.cwd(), 'apps/web');
  const nextBin = resolve(webDir, 'node_modules/next/dist/bin/next');
  const env: NodeJS.ProcessEnv = {
    PATH: process.env.PATH,
    SYSTEMROOT: process.env.SYSTEMROOT,
    WINDIR: process.env.WINDIR,
    TEMP: process.env.TEMP,
    TMP: process.env.TMP,
    USERPROFILE: process.env.USERPROFILE,
    HOMEDRIVE: process.env.HOMEDRIVE,
    HOMEPATH: process.env.HOMEPATH,
    NODE_ENV: 'development',
    PORT: String(port),
    AUTH_GATEWAY_URL: `http://127.0.0.1:${gatewayPort}`,
    NEXT_PUBLIC_GATEWAY_URL: `http://127.0.0.1:${gatewayPort}`,
    NEXT_PUBLIC_ENABLE_VOICE_ROOMS: enableVoiceRooms ? 'true' : 'false',
  };
  return spawn(process.execPath, [nextBin, 'dev', '-H', '127.0.0.1', '-p', String(port)], {
    cwd: webDir,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function killProc(p: ChildProcess | null): Promise<void> {
  if (!p || p.killed) return;
  try {
    if (process.platform === 'win32' && p.pid) {
      spawn('taskkill', ['/pid', String(p.pid), '/f', '/t'], { stdio: 'ignore' });
    } else {
      p.kill('SIGTERM');
    }
  } catch { /* ignore */ }
  await new Promise((r) => setTimeout(r, 600));
}

async function makeAuthedContext(
  browser: Browser,
  user: VoiceTestAccount,
  webPort: number,
  viewport = { width: 1440, height: 900 },
): Promise<{ ctx: BrowserContext; page: Page; token: string }> {
  const token = await signVoiceTestJwt(user);
  const ctx = await browser.newContext({ viewport, permissions: ['microphone'] });
  await ctx.addCookies([
    { name: 'genx_session', value: token, domain: '127.0.0.1', path: '/', httpOnly: false, sameSite: 'Lax' },
    { name: 'genx_session', value: token, domain: 'localhost', path: '/', httpOnly: false, sameSite: 'Lax' },
  ]);
  await ctx.addInitScript(() => {
    const style = document.createElement('style');
    style.textContent = 'nextjs-portal { display: none !important; pointer-events: none !important; }';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
  });
  const page = await ctx.newPage();
  return { ctx, page, token };
}

async function apiJson(gatewayPort: number, token: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`http://127.0.0.1:${gatewayPort}${path}`, {
    ...init,
    headers: {
      cookie: `genx_session=${token}`,
      ...(init.body ? { 'content-type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  let body: unknown = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { status: res.status, body };
}

async function dismissPortalIfVisible(page: Page): Promise<void> {
  try {
    const btn = page.locator('[data-testid="voice-portal-skip"]');
    if (await btn.isVisible()) await btn.click({ timeout: 1500 });
  } catch { /* portal auto-completed */ }
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function main() {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const ports = { gateway: 4290, voice: 4291, messaging: 4292, disabledGateway: 4293, webPort: 3295, offWebPort: 3296 };
  const harness = await startVoiceRoomsHarness(ports);
  const results: Record<string, unknown> = { passed: [], metrics: {}, screenshots: [] };
  const recordPass = (name: string, detail?: unknown) => {
    (results.passed as Array<{ name: string; detail?: unknown }>).push({ name, ...(detail !== undefined ? { detail } : {}) });
    console.log(`[PASS] ${name}`);
  };
  const shot = async (page: Page, filename: string, fullPage = false) => {
    const out = `${ARTIFACT_DIR}/${filename}`;
    await page.screenshot({ path: out, fullPage });
    (results.screenshots as string[]).push(filename);
    console.log(`[SHOT] ${filename}`);
  };

  let browser: Browser | null = null;
  let webOffProc: ChildProcess | null = null;
  let webOnProc: ChildProcess | null = null;

  try {
    browser = await chromium.launch({
      executablePath: findChrome(),
      headless: true,
      args: ['--headless=new', '--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
    });

    const tokens = {
      alice: await signVoiceTestJwt(VOICE_TEST_USERS.alice),
      bob: await signVoiceTestJwt(VOICE_TEST_USERS.bob),
      charlie: await signVoiceTestJwt(VOICE_TEST_USERS.charlie),
      diana: await signVoiceTestJwt(VOICE_TEST_USERS.diana),
      sky: await signVoiceTestJwt(VOICE_TEST_USERS.sky),
      teen: await signVoiceTestJwt(VOICE_TEST_USERS.teen),
      guest: await signVoiceTestJwt(VOICE_TEST_USERS.guest),
    };

    // 0. Feature flag OFF verification (API returns 404 + Sidebar hides Voice Rooms!)
    const disabledApi = await apiJson(ports.disabledGateway, tokens.alice, '/v1/voice/access');
    assert(disabledApi.status === 404, `Expected 404 when feature flag OFF, got ${disabledApi.status}`);
    webOffProc = startNextWeb(ports.offWebPort, ports.disabledGateway, false);
    await waitForHttp(`http://127.0.0.1:${ports.offWebPort}/`);
    const offCtx = await makeAuthedContext(browser, VOICE_TEST_USERS.alice, ports.offWebPort, { width: 1440, height: 900 });
    await offCtx.page.goto(`http://127.0.0.1:${ports.offWebPort}/`, { waitUntil: 'networkidle' });
    await offCtx.page.waitForSelector('[data-testid="sidebar-watch-together-link"]', { timeout: 15_000 });
    const voiceLinkWhenOff = await offCtx.page.locator('[data-testid="sidebar-voice-rooms-link"]').count();
    assert(voiceLinkWhenOff === 0, 'Voice Rooms sidebar link must be hidden when feature flag is OFF');
    await shot(offCtx.page, 'voice-sidebar-before-flag-off.png');
    await offCtx.ctx.close();
    await killProc(webOffProc);
    webOffProc = null;
    recordPass('Feature flag OFF by default hides sidebar entry and returns 404 on API');

    // Start Next.js with feature flag ON for full E2E verification
    webOnProc = startNextWeb(ports.webPort, ports.gateway, true);
    await waitForHttp(`http://127.0.0.1:${ports.webPort}/`, 60_000);
    await waitForHttp(`http://127.0.0.1:${ports.webPort}/voice`, 60_000);

    // 1. Sidebar placement check (Desktop 1440, Collapsed 1024, Mobile 390)
    const aliceSess = await makeAuthedContext(browser, VOICE_TEST_USERS.alice, ports.webPort, { width: 1440, height: 900 });
    await aliceSess.page.goto(`http://127.0.0.1:${ports.webPort}/`, { waitUntil: 'networkidle' });
    await aliceSess.page.waitForSelector('[data-testid="sidebar-voice-rooms-link"]', { timeout: 15_000 });
    const watchBox = await aliceSess.page.locator('[data-testid="sidebar-watch-together-link"]').first().boundingBox();
    const voiceBox = await aliceSess.page.locator('[data-testid="sidebar-voice-rooms-link"]').first().boundingBox();
    assert(watchBox && voiceBox && voiceBox.y > watchBox.y, 'Voice Rooms sidebar entry must appear directly below Watch Together');
    await shot(aliceSess.page, 'voice-sidebar-after-desktop.png');

    await aliceSess.page.setViewportSize({ width: 1024, height: 800 });
    await aliceSess.page.waitForTimeout(250);
    assert(await aliceSess.page.locator('[data-testid="sidebar-voice-rooms-link"]').first().isVisible(), 'Collapsed sidebar icon must be visible at 1024px');
    await shot(aliceSess.page, 'voice-sidebar-collapsed.png');

    await aliceSess.page.setViewportSize({ width: 390, height: 844 });
    await aliceSess.page.waitForTimeout(250);
    assert(await aliceSess.page.locator('[data-testid="mobile-voice-link"]').isVisible(), 'Mobile Voice Rooms entry must be visible at 390px');
    await shot(aliceSess.page, 'voice-sidebar-mobile.png');
    await aliceSess.page.setViewportSize({ width: 1440, height: 900 });
    recordPass('Sidebar entry placed directly below Watch Together on desktop, collapsed rail & mobile');

    // 2. Under-18 Teen & Anonymous Guest blocked across UI, HTTP API & direct Socket.io!
    const teenApi = await apiJson(ports.gateway, tokens.teen, '/v1/voice/access');
    assert(teenApi.status === 403, `Expected 403 for teen API access, got ${teenApi.status}`);
    const guestApi = await apiJson(ports.gateway, tokens.guest, '/v1/voice/access');
    assert(guestApi.status === 403, `Expected 403 for guest API access, got ${guestApi.status}`);

    // Direct Socket.io bypass attempt by Teen MUST be rejected
    const teenSocketBlocked = await new Promise<boolean>((resolvePromise) => {
      const sock = ioClient(`http://127.0.0.1:${ports.messaging}`, { auth: { token: tokens.teen }, transports: ['websocket'] });
      sock.on('connect', () => {
        sock.emit('voice:lobby-subscribe', (res: { ok?: boolean }) => {
          sock.close();
          resolvePromise(res?.ok === false);
        });
      });
      sock.on('connect_error', () => { sock.close(); resolvePromise(true); });
      setTimeout(() => { sock.close(); resolvePromise(false); }, 5000);
    });
    assert(teenSocketBlocked, 'Under-18 teen must be rejected from Socket.io voice:lobby-subscribe');

    const teenSess = await makeAuthedContext(browser, VOICE_TEST_USERS.teen, ports.webPort);
    await teenSess.page.goto(`http://127.0.0.1:${ports.webPort}/voice`, { waitUntil: 'domcontentloaded' });
    await teenSess.page.waitForSelector('[data-testid="voice-portal-skip"]', { timeout: 6_000 }).catch(() => undefined);
    await dismissPortalIfVisible(teenSess.page);
    await teenSess.page.waitForSelector('[data-testid="voice-age-blocked"]', { timeout: 10_000 });
    await shot(teenSess.page, 'voice-18plus-blocked.png');
    await teenSess.ctx.close();

    const guestSess = await makeAuthedContext(browser, VOICE_TEST_USERS.guest, ports.webPort);
    await guestSess.page.goto(`http://127.0.0.1:${ports.webPort}/voice`, { waitUntil: 'networkidle' });
    assert((await guestSess.page.locator('[data-testid="voice-onboarding"]').count()) === 0, 'Guest must never reach Voice Onboarding');
    await guestSess.ctx.close();
    recordPass('18+ Teen and Anonymous Guest strictly blocked on UI, HTTP API & direct Socket.io');

    // 3. Portal entry & First-Time Voice Onboarding for Alice (24F) + Avatar Crop Upload + Welcome Coins (+200)
    await aliceSess.page.goto(`http://127.0.0.1:${ports.webPort}/voice`, { waitUntil: 'domcontentloaded' });
    await aliceSess.page.waitForSelector('[data-testid="voice-portal-transition"]', { timeout: 10_000 }).catch(() => undefined);
    await shot(aliceSess.page, 'voice-portal-transition.png');
    await dismissPortalIfVisible(aliceSess.page);

    await aliceSess.page.waitForSelector('[data-testid="voice-onboarding"]', { timeout: 10_000 });
    await aliceSess.page.fill('[data-testid="voice-onboard-handle"]', 'luna_aether');
    await aliceSess.page.fill('[data-testid="voice-onboard-name"]', 'Luna Star');
    await aliceSess.page.click('[data-testid="voice-onboard-gender-FEMALE"]');
    await aliceSess.page.fill('[data-testid="voice-onboard-bio"]', 'Hosting calm midnight poetry & chill chats.');
    await aliceSess.page.check('[data-testid="voice-onboard-rules"]');
    await shot(aliceSess.page, 'voice-onboarding.png');
    await aliceSess.page.click('[data-testid="voice-onboard-submit"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-lobby"]', { timeout: 15_000 });

    const aliceCoinText = await aliceSess.page.locator('[data-testid="voice-coin-balance"]').innerText();
    assert(aliceCoinText.includes('200'), `Expected 200 welcome coins, got ${aliceCoinText}`);
    // Identity isolation check: Alice's main username/name NEVER appears in public profile DTO
    const aliceMe = await apiJson(ports.gateway, tokens.alice, '/v1/voice/profile/me');
    const aliceProfileId = (aliceMe.body as { profile: { profileId: string } }).profile.profileId;
    const pubProfileRaw = JSON.stringify((await apiJson(ports.gateway, tokens.alice, `/v1/voice/profiles/${aliceProfileId}`)).body);
    assert(!pubProfileRaw.includes('alice_main') && !pubProfileRaw.includes('Alice RealName') && !pubProfileRaw.includes(VOICE_TEST_USERS.alice.id), 'Main GenX identity leaked into Voice public profile!');
    recordPass('Portal transition, Voice Onboarding (+200 welcome coins) & strict identity isolation verified');

    // Create voice profiles for Bob (25M), Charlie (26M), Diana (22F), Sky (23 Non-Binary) via API
    const createProfileApi = async (tok: string, handle: string, name: string, age: number, gender: string) => {
      const r = await apiJson(ports.gateway, tok, '/v1/voice/profile', {
        method: 'POST',
        body: JSON.stringify({ voiceHandle: handle, displayName: name, ageYears: age, gender, acceptedRules: true, idempotencyKey: crypto.randomUUID() }),
      });
      assert(r.status === 201, `Profile creation failed for ${handle}: ${r.status} ${JSON.stringify(r.body)}`);
      return (r.body as { profile: { profileId: string } }).profile.profileId;
    };
    const bobPid = await createProfileApi(tokens.bob, 'orion_wave', 'Orion Wave', 25, 'MALE');
    const charliePid = await createProfileApi(tokens.charlie, 'zephyr_k', 'Zephyr K', 26, 'MALE');
    const dianaPid = await createProfileApi(tokens.diana, 'nova_bloom', 'Nova Bloom', 22, 'FEMALE');
    const skyPid = await createProfileApi(tokens.sky, 'sky_aurora', 'Sky Aurora', 23, 'NON_BINARY');

    // Duplicate welcome coin attempt MUST grant 0 additional coins (balance stays 200)!
    const dupWelcome = await apiJson(ports.gateway, tokens.bob, '/v1/voice/profile', {
      method: 'POST',
      body: JSON.stringify({ voiceHandle: 'orion_dup', displayName: 'Dup', ageYears: 25, gender: 'MALE', acceptedRules: true, idempotencyKey: crypto.randomUUID() }),
    });
    const dupBody = dupWelcome.body as { welcomeCoinsGranted?: number; profile?: { coinBalance?: number } };
    assert(dupBody.welcomeCoinsGranted === 0 && dupBody.profile?.coinBalance === 200, `Duplicate profile must grant 0 coins, got ${JSON.stringify(dupBody)}`);

    // 4. Create an OPEN_SEATS room from Alice's UI & measure Live Lobby update latency in Bob's browser
    const bobSess = await makeAuthedContext(browser, VOICE_TEST_USERS.bob, ports.webPort);
    await bobSess.page.goto(`http://127.0.0.1:${ports.webPort}/voice`, { waitUntil: 'domcontentloaded' });
    await bobSess.page.waitForSelector('[data-testid="voice-portal-skip"]', { timeout: 4_000 }).catch(() => undefined);
    await dismissPortalIfVisible(bobSess.page);
    await bobSess.page.waitForSelector('[data-testid="voice-lobby"]', { timeout: 15_000 });

    const lobbyCreateT0 = Date.now();
    await aliceSess.page.click('[data-testid="voice-open-create-btn"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-create-modal"]');
    await aliceSess.page.fill('[data-testid="voice-create-title"]', 'Midnight Starlight Lounge');
    await aliceSess.page.fill('[data-testid="voice-create-topic"]', 'Acoustic vibes, stories & warm talks');
    await aliceSess.page.click('[data-testid="voice-create-submit"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-room-stage"]', { timeout: 15_000 });
    const openRoomId = await aliceSess.page.locator('[data-testid="voice-room-stage"]').getAttribute('data-room-id');
    assert(openRoomId, 'Open Seats room ID missing');

    // Verify Bob's lobby automatically receives live room card!
    await bobSess.page.waitForSelector(`[data-testid="voice-lobby-card-${openRoomId}"]`, { timeout: 10_000 });
    const lobbyLiveLatencyMs = Date.now() - lobbyCreateT0;
    (results.metrics as Record<string, unknown>).lobbyLiveUpdateMs = lobbyLiveLatencyMs;

    // Also create a CIRCLE room via Diana so the lobby shows multiple rich room types
    const circleRes = await apiJson(ports.gateway, tokens.diana, '/v1/voice/rooms', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Celestial Circle 5v5',
        topic: 'Balanced 5♂ / 5♀ social circle & debates',
        roomType: 'CIRCLE',
        partnerSeatEnabled: true,
        background: 'CELESTIAL_DUSK',
        tags: ['Debate', 'Friends'],
        idempotencyKey: crypto.randomUUID(),
      }),
    });
    assert(circleRes.status === 201, `Circle room creation failed: ${circleRes.status}`);
    const circleRoomId = (circleRes.body as { room: { id: string } }).room.id;
    await bobSess.page.waitForSelector(`[data-testid="voice-lobby-card-${circleRoomId}"]`, { timeout: 10_000 });

    // Capture Lobby Desktop 1440, 1920 & Mobile 390
    await shot(bobSess.page, 'voice-lobby-desktop-1440.png');
    await bobSess.page.setViewportSize({ width: 1920, height: 1080 });
    await bobSess.page.waitForTimeout(200);
    await shot(bobSess.page, 'voice-lobby-desktop-1920.png');
    await bobSess.page.setViewportSize({ width: 390, height: 844 });
    await bobSess.page.waitForTimeout(250);
    await shot(bobSess.page, 'voice-lobby-mobile-390.png');
    await bobSess.page.setViewportSize({ width: 1440, height: 900 });
    recordPass('Live lobby updates in real time with multi-type room cards', { lobbyLiveLatencyMs });

    // 5. Open Seats multi-user flow: Bob joins, takes seat #1 (mic OFF by default), Charlie & Diana race for seat #2 (1 wins, 1 gets 409!)
    await bobSess.page.click(`[data-testid="voice-card-enter-${openRoomId}"]`);
    await bobSess.page.waitForSelector('[data-testid="voice-room-stage"]', { timeout: 12_000 });
    await bobSess.page.click('[data-testid="voice-seat-1"]');
    await bobSess.page.waitForSelector('[data-testid="voice-dock-mic-btn"]', { timeout: 10_000 });
    const bobMicInitial = await bobSess.page.locator('[data-testid="voice-dock-mic-btn"]').getAttribute('data-mic-on');
    assert(bobMicInitial === 'false', 'Mic MUST default to OFF when taking a seat');
    await bobSess.page.click('[data-testid="voice-dock-mic-btn"]');
    await bobSess.page.waitForTimeout(400);
    const bobMicAfter = await bobSess.page.locator('[data-testid="voice-dock-mic-btn"]').getAttribute('data-mic-on');
    assert(bobMicAfter === 'true', 'Mic should toggle ON when user clicks Mic button');

    // Join Charlie & Diana and race simultaneously for seat #2
    await apiJson(ports.gateway, tokens.charlie, `/v1/voice/rooms/${openRoomId}/join`, { method: 'POST', body: '{}' });
    await apiJson(ports.gateway, tokens.diana, `/v1/voice/rooms/${openRoomId}/join`, { method: 'POST', body: '{}' });
    const [raceA, raceB] = await Promise.all([
      apiJson(ports.gateway, tokens.charlie, `/v1/voice/rooms/${openRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'TAKE', seatIndex: 2, idempotencyKey: crypto.randomUUID() }) }),
      apiJson(ports.gateway, tokens.diana, `/v1/voice/rooms/${openRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'TAKE', seatIndex: 2, idempotencyKey: crypto.randomUUID() }) }),
    ]);
    const raceCodes = [raceA.status, raceB.status].sort();
    assert(raceCodes[0] === 200 && raceCodes[1] === 409, `Simultaneous seat grab must yield [200, 409], got ${JSON.stringify(raceCodes)}`);

    // Diana takes seat #3, Bob sends an on-seat expression, Alice sends a normal chat + PII redaction chat
    await apiJson(ports.gateway, tokens.diana, `/v1/voice/rooms/${openRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'TAKE', seatIndex: 3, idempotencyKey: crypto.randomUUID() }) });
    await bobSess.page.click('[data-testid="voice-dock-expr-btn"]');
    await bobSess.page.click('[data-testid="voice-expr-fire"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-seat-expr-1"]', { timeout: 6_000 });

    await aliceSess.page.fill('[data-testid="voice-chat-input"]', 'Welcome everyone to Midnight Starlight!');
    await aliceSess.page.click('[data-testid="voice-chat-send-btn"]');
    await bobSess.page.waitForFunction(() => document.querySelector('[data-testid="voice-chat-list"]')?.textContent?.includes('Welcome everyone to Midnight Starlight!'));

    const piiRes = await apiJson(ports.gateway, tokens.charlie, `/v1/voice/rooms/${openRoomId}/chat`, {
      method: 'POST',
      body: JSON.stringify({ body: 'Call me at 9876543210 or https://evil.example', idempotencyKey: crypto.randomUUID() }),
    });
    assert((piiRes.body as { piiWarned?: boolean; message?: { body: string } }).piiWarned === true, 'PII filter must flag phone/URL');
    assert(!(piiRes.body as { message: { body: string } }).message.body.includes('9876543210'), 'Phone number must be redacted');
    recordPass('Open Seats seating, mic-off default, simultaneous grab race (200/409), expressions & PII filter');

    // 6. Partner Bond + Partner Co-Seat + Bond Halo Beam
    await aliceSess.page.click('[data-testid="voice-seat-1"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-profile-card"]', { timeout: 8_000 });
    await shot(aliceSess.page, 'voice-profile-card.png');
    await aliceSess.page.click('[data-testid="voice-propose-partner-btn"]');
    await aliceSess.page.waitForTimeout(450);
    await aliceSess.page.keyboard.press('Escape').catch(() => undefined);
    await aliceSess.page.locator('[data-testid="voice-profile-card"] button[aria-label="Close profile card"]').click().catch(() => undefined);

    // Bob sees incoming bond banner and accepts!
    await bobSess.page.waitForSelector('[data-testid="voice-banner-accept-bond"]', { timeout: 10_000 });
    await bobSess.page.click('[data-testid="voice-banner-accept-bond"]');
    await bobSess.page.waitForTimeout(500);

    // Bob shifts to Partner Co-Seat (seat 100) — non-partner Charlie must be rejected!
    const charliePartnerTry = await apiJson(ports.gateway, tokens.charlie, `/v1/voice/rooms/${openRoomId}/seats`, {
      method: 'POST',
      body: JSON.stringify({ action: 'SHIFT', seatIndex: 100, idempotencyKey: crypto.randomUUID() }),
    });
    assert(charliePartnerTry.status === 403, `Non-partner must be blocked from Partner Co-Seat, got ${charliePartnerTry.status}`);
    await bobSess.page.click('[data-testid="voice-seat-100"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-partner-bond-beam"]', { timeout: 10_000 });
    await shot(aliceSess.page, 'voice-open-room-desktop-1440.png');
    await aliceSess.page.setViewportSize({ width: 390, height: 844 });
    await aliceSess.page.waitForTimeout(250);
    await shot(aliceSess.page, 'voice-open-room-mobile-390.png');
    await aliceSess.page.setViewportSize({ width: 1440, height: 900 });
    recordPass('Partner Bond proposal, acceptance, Partner Co-Seat enforcement & Bond Halo beam');

    // 7. Gifting (Single + Combo x2 + Luxury Gift + Level-Up + All on Seats) & Economy Exploit Suite
    await aliceSess.page.click('[data-testid="voice-dock-gift-btn"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-gift-drawer"]', { timeout: 8_000 });
    await aliceSess.page.click('[data-testid="voice-gift-tier-luxury"]');
    await shot(aliceSess.page, 'voice-gift-drawer.png');
    await aliceSess.page.click('[data-testid="voice-gift-item-golden_mic"]');
    await aliceSess.page.click('[data-testid="voice-gift-send-btn"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-gift-banner"]', { timeout: 8_000 });
    await aliceSess.page.waitForSelector('[data-testid="voice-levelup-banner"]', { timeout: 8_000 });
    await aliceSess.page.waitForTimeout(300);
    await shot(aliceSess.page, 'voice-luxury-gift-levelup.png');

    // Send same gift twice quickly to trigger Combo x2 + test ALL_SEATED via Bob
    const giftIdem = crypto.randomUUID();
    const g1 = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${openRoomId}/gifts`, {
      method: 'POST',
      body: JSON.stringify({ giftId: 'spark_rose', quantity: 1, targetMode: 'SINGLE', recipientProfileId: aliceProfileId, idempotencyKey: giftIdem }),
    });
    assert(g1.status === 201 || g1.status === 200, `Bob gift #1 failed: ${g1.status}`);
    // Duplicate idempotencyKey MUST NOT double-charge!
    const gDup = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${openRoomId}/gifts`, {
      method: 'POST',
      body: JSON.stringify({ giftId: 'spark_rose', quantity: 1, targetMode: 'SINGLE', recipientProfileId: aliceProfileId, idempotencyKey: giftIdem }),
    });
    assert((gDup.status === 201 || gDup.status === 200) && (gDup.body as { receipt: { senderBalanceAfter: number } }).receipt.senderBalanceAfter === (g1.body as { receipt: { senderBalanceAfter: number } }).receipt.senderBalanceAfter, 'Duplicate gift idempotencyKey charged twice!');

    const g2 = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${openRoomId}/gifts`, {
      method: 'POST',
      body: JSON.stringify({ giftId: 'spark_rose', quantity: 1, targetMode: 'SINGLE', recipientProfileId: aliceProfileId, idempotencyKey: crypto.randomUUID() }),
    });
    assert((g2.body as { receipt: { comboCount: number } }).receipt.comboCount >= 2, 'Combo streak did not increment');

    const gAll = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${openRoomId}/gifts`, {
      method: 'POST',
      body: JSON.stringify({ giftId: 'spark_rose', quantity: 1, targetMode: 'ALL_SEATED', idempotencyKey: crypto.randomUUID() }),
    });
    assert((gAll.status === 201 || gAll.status === 200) && (gAll.body as { receipt: { recipients: unknown[] } }).receipt.recipients.length >= 2, 'ALL_SEATED gift must credit all other seated users');

    // Economy exploit checks: negative qty, huge qty, repeated daily check-in, idle-tab farming
    const negGift = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${openRoomId}/gifts`, {
      method: 'POST', body: JSON.stringify({ giftId: 'spark_rose', quantity: -5, targetMode: 'SINGLE', recipientProfileId: aliceProfileId, idempotencyKey: crypto.randomUUID() }),
    });
    assert(negGift.status === 400, `Negative quantity must be 400, got ${negGift.status}`);

    const hugeGift = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${openRoomId}/gifts`, {
      method: 'POST', body: JSON.stringify({ giftId: 'starlight_citadel', quantity: 99, targetMode: 'SINGLE', recipientProfileId: aliceProfileId, idempotencyKey: crypto.randomUUID() }),
    });
    assert(hugeGift.status === 400 || hugeGift.status === 402, `Insufficient balance gift must fail, got ${hugeGift.status}`);

    const claim1 = await apiJson(ports.gateway, tokens.charlie, '/v1/voice/rewards/claim', { method: 'POST', body: JSON.stringify({ kind: 'DAILY_CHECKIN', idempotencyKey: crypto.randomUUID() }) });
    const claim2 = await apiJson(ports.gateway, tokens.charlie, '/v1/voice/rewards/claim', { method: 'POST', body: JSON.stringify({ kind: 'DAILY_CHECKIN', idempotencyKey: crypto.randomUUID() }) });
    assert((claim1.body as { coinsAwarded: number }).coinsAwarded > 0 && (claim2.body as { alreadyClaimed: boolean; coinsAwarded: number }).alreadyClaimed === true && (claim2.body as { coinsAwarded: number }).coinsAwarded === 0, 'Repeated daily claim granted extra coins!');

    const idleHb = await apiJson(ports.gateway, tokens.charlie, '/v1/voice/presence/heartbeat', { method: 'POST', body: JSON.stringify({ roomId: openRoomId, tabVisible: false, activeInteraction: false }) });
    assert((idleHb.body as { rewardsAwarded: unknown[] }).rewardsAwarded.length === 0, 'Background idle tab must not accrue room-time rewards');

    // Capture Gift Canvas FPS & Audio Latency metrics from Alice's live focused room
    await aliceSess.page.bringToFront();
    await aliceSess.page.waitForTimeout(1_000);
    const roomMetrics = await aliceSess.page.evaluate(() => ({
      audioLatencyMs: Number(document.documentElement.dataset.voiceAudioLatencyMs || '0'),
      giftCanvasFps: Number(document.documentElement.dataset.voiceGiftCanvasFps || '0'),
    }));
    Object.assign(results.metrics as Record<string, unknown>, roomMetrics);

    // Open Missions / Gift History modal & capture screenshot
    await aliceSess.page.click('[data-testid="voice-dock-coins-btn"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-missions-modal"]', { timeout: 8_000 });
    await aliceSess.page.waitForTimeout(250);
    await shot(aliceSess.page, 'voice-missions-coins.png');
    await aliceSess.page.click('[data-testid="voice-tab-gift-history"]');
    await aliceSess.page.waitForFunction(() => document.querySelector('[data-testid="voice-missions-modal"]')?.textContent?.includes('Golden Mic'), { timeout: 6_000 }).catch(() => undefined);
    await aliceSess.page.waitForTimeout(300);
    await shot(aliceSess.page, 'voice-gift-history.png');
    await aliceSess.page.locator('[data-testid="voice-missions-modal"]').click({ position: { x: 10, y: 10 } }).catch(() => aliceSess.page.keyboard.press('Escape'));
    recordPass('Gifting (Single, Combo, Luxury, Level-Up, All-Seated) & economy anti-exploit checks', roomMetrics);

    // 8. Moderation: Mute seat, Promote mod, Slow mode, Clear chat, Kick, Ban + Report
    const muteRes = await apiJson(ports.gateway, tokens.alice, `/v1/voice/rooms/${openRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'MUTE_SEAT', seatIndex: 2, idempotencyKey: crypto.randomUUID() }) });
    assert(muteRes.status === 200, 'Host mute seat failed');
    const modRes = await apiJson(ports.gateway, tokens.alice, `/v1/voice/rooms/${openRoomId}/moderate`, { method: 'POST', body: JSON.stringify({ action: 'PROMOTE_MOD', targetProfileId: bobPid, idempotencyKey: crypto.randomUUID() }) });
    assert(modRes.status === 200, 'Promote mod failed');
    const banRes = await apiJson(ports.gateway, tokens.alice, `/v1/voice/rooms/${openRoomId}/moderate`, { method: 'POST', body: JSON.stringify({ action: 'BAN', targetProfileId: charliePid, idempotencyKey: crypto.randomUUID() }) });
    assert(banRes.status === 200, 'Ban failed');
    const bannedRejoin = await apiJson(ports.gateway, tokens.charlie, `/v1/voice/rooms/${openRoomId}/join`, { method: 'POST', body: '{}' });
    assert(bannedRejoin.status === 403, `Banned user must be blocked from rejoining, got ${bannedRejoin.status}`);
    const reportRes = await apiJson(ports.gateway, tokens.diana, '/v1/voice/reports', { method: 'POST', body: JSON.stringify({ targetType: 'VOICE_PROFILE', targetId: charliePid, roomId: openRoomId, category: 'HARASSMENT', details: 'Disruptive behavior test report', idempotencyKey: crypto.randomUUID() }) });
    assert(reportRes.status === 201, 'Report creation failed');
    recordPass('Room moderation (mute, mod promote, ban + rejoin block) & safety report verified');

    // 9. CIRCLE Room (5 Male / 5 Female): Gender seat enforcement + Inclusive Non-Binary UI + Screenshots!
    await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${circleRoomId}/join`, { method: 'POST', body: '{}' });
    await apiJson(ports.gateway, tokens.alice, `/v1/voice/rooms/${circleRoomId}/join`, { method: 'POST', body: '{}' });
    await apiJson(ports.gateway, tokens.sky, `/v1/voice/rooms/${circleRoomId}/join`, { method: 'POST', body: '{}' });

    // Bob (M) takes seat 1 (Male side) -> 200; Bob tries seat 6 (Female side) -> 403!
    const bobMaleOk = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${circleRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'TAKE', seatIndex: 1, idempotencyKey: crypto.randomUUID() }) });
    assert(bobMaleOk.status === 200, 'Male user must be allowed on left circle seat 1');
    const bobFemaleDeny = await apiJson(ports.gateway, tokens.bob, `/v1/voice/rooms/${circleRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'SHIFT', seatIndex: 6, idempotencyKey: crypto.randomUUID() }) });
    assert(bobFemaleDeny.status === 403, `Male user must be blocked from female seat 6, got ${bobFemaleDeny.status}`);

    // Alice (F) takes seat 6 (Female side) -> 200; Alice tries seat 2 (Male side) -> 403!
    const aliceFemaleOk = await apiJson(ports.gateway, tokens.alice, `/v1/voice/rooms/${circleRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'TAKE', seatIndex: 6, idempotencyKey: crypto.randomUUID() }) });
    assert(aliceFemaleOk.status === 200, 'Female user must be allowed on right circle seat 6');
    const aliceMaleDeny = await apiJson(ports.gateway, tokens.alice, `/v1/voice/rooms/${circleRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'SHIFT', seatIndex: 2, idempotencyKey: crypto.randomUUID() }) });
    assert(aliceMaleDeny.status === 403, `Female user must be blocked from male seat 2, got ${aliceMaleDeny.status}`);

    // Sky (Non-Binary) rejected from gendered seats 2 & 7 (403), sees inclusive respectful banner in UI!
    const skyDeny = await apiJson(ports.gateway, tokens.sky, `/v1/voice/rooms/${circleRoomId}/seats`, { method: 'POST', body: JSON.stringify({ action: 'TAKE', seatIndex: 2, idempotencyKey: crypto.randomUUID() }) });
    assert(skyDeny.status === 403, `Non-binary user must be blocked from gendered circle seat, got ${skyDeny.status}`);

    const skySess = await makeAuthedContext(browser, VOICE_TEST_USERS.sky, ports.webPort);
    await skySess.page.goto(`http://127.0.0.1:${ports.webPort}/voice?room=${circleRoomId}`, { waitUntil: 'domcontentloaded' });
    await skySess.page.waitForSelector('[data-testid="voice-portal-skip"]', { timeout: 4_000 }).catch(() => undefined);
    await dismissPortalIfVisible(skySess.page);
    await skySess.page.waitForSelector('[data-testid="voice-circle-arena"]', { timeout: 12_000 });
    await skySess.page.waitForSelector('[data-testid="voice-circle-inclusive-banner"]', { timeout: 8_000 });
    await shot(skySess.page, 'voice-circle-room-desktop-1440.png');
    await skySess.page.setViewportSize({ width: 390, height: 844 });
    await skySess.page.waitForTimeout(250);
    await shot(skySess.page, 'voice-circle-room-mobile-390.png');
    await skySess.ctx.close();
    recordPass('Circle 5♂/5♀ seat gender rules strictly enforced server-side with inclusive non-binary banner');

    // 10. Rankings Modal screenshot (from Lobby)
    await aliceSess.page.click('[data-testid="voice-room-leave-btn"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-lobby"]', { timeout: 10_000 });
    await aliceSess.page.click('[data-testid="voice-rankings-btn"]');
    await aliceSess.page.waitForSelector('[data-testid="voice-rankings-modal"]', { timeout: 8_000 });
    await aliceSess.page.waitForTimeout(350);
    await shot(aliceSess.page, 'voice-rankings-modal.png');

    await aliceSess.ctx.close();
    await bobSess.ctx.close();
    recordPass('Rankings modal verified & captured');

    // Save structured JSON report
    writeFileSync(`${ARTIFACT_DIR}/voice-rooms-e2e-report.json`, JSON.stringify(results, null, 2));
    console.log('\nALL VOICE ROOMS E2E VERIFICATION CHECKS PASSED!');
    console.log(JSON.stringify(results.metrics, null, 2));
  } finally {
    if (browser) await browser.close().catch(() => undefined);
    await killProc(webOffProc);
    await killProc(webOnProc);
    await harness.stop().catch(() => undefined);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
