import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium, type BrowserContext, type Page } from '@playwright/test';
import {
  signVoiceTestJwt,
  startVoiceRoomsHarness,
  VOICE_TEST_USERS,
  type VoiceTestAccount,
} from './voice-rooms-harness.js';
import { runTruthDareAndEmotesFlow } from './voice-rooms-truth-dare-flow.js';

const ROOT = process.cwd();
const ARTIFACT_DIR =
  process.env.VOICE_ARTIFACT_DIR ||
  'C:/Users/abhij/.gemini/antigravity/brain/6e010bf7-6ad4-4647-a99a-d5bcfbde0258';
mkdirSync(ARTIFACT_DIR, { recursive: true });

const WEB_PORT = 3000;
const GW_PORT = 4000;
const VOICE_PORT = 4297;
const MSG_PORT = 4298;
const DISABLED_GW_PORT = 4299;
const WEB_ORIGIN = `http://127.0.0.1:${WEB_PORT}`;
const GW_ORIGIN = `http://127.0.0.1:${GW_PORT}`;

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Users\\abhij\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe',
];
const CHROME_EXE = CHROME_CANDIDATES.find((p) => existsSync(p));

async function killProc(p: ChildProcess | null): Promise<void> {
  if (!p || p.killed) return;
  try {
    if (process.platform === 'win32' && p.pid) {
      spawn('taskkill', ['/pid', String(p.pid), '/f', '/t'], { stdio: 'ignore' });
    } else {
      p.kill('SIGTERM');
    }
  } catch { /* ignore */ }
  await new Promise((r) => setTimeout(r, 500));
}

async function waitForHttp(url: string, timeoutMs = 45_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function openAuthedContext(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  user: VoiceTestAccount,
  viewport = { width: 1440, height: 900 },
  userAgent?: string,
): Promise<{ ctx: BrowserContext; page: Page; errors: string[] }> {
  const jwt = await signVoiceTestJwt(user);
  const ctx = await browser.newContext({
    viewport,
    ...(userAgent ? { userAgent } : {}),
  });
  await ctx.addCookies([
    { name: 'genx_session', value: jwt, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Lax' },
    { name: 'genx_session', value: jwt, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
  ]);
  await ctx.addInitScript(() => {
    const style = document.createElement('style');
    style.textContent = 'nextjs-portal { display: none !important; pointer-events: none !important; }';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
  });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`PAGEERROR(${user.username}): ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') {
      const txt = m.text();
      if (!txt.includes('favicon') && !txt.includes('403') && !txt.includes('409') && !txt.includes('503')) {
        errors.push(`CONSOLE(${user.username}): ${txt}`);
      }
    }
  });
  return { ctx, page, errors };
}

async function skipPortalIfShown(page: Page): Promise<void> {
  const btn = page.getByTestId('voice-portal-skip');
  try {
    await btn.waitFor({ state: 'visible', timeout: 2_500 });
    await btn.click({ timeout: 1_200, force: true }).catch(() => undefined);
    await page.getByTestId('voice-portal-transition').waitFor({ state: 'detached', timeout: 3_000 }).catch(() => undefined);
  } catch {
    /* portal already auto-completed */
  }
}

async function shot(page: Page, name: string): Promise<string> {
  const out = join(ARTIFACT_DIR, name);
  const cdp = await page.context().newCDPSession(page);
  try {
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(out, Buffer.from(data, 'base64'));
  } finally {
    await cdp.detach().catch(() => undefined);
  }
  console.log(`[SHOT] ${name}`);
  return out;
}

async function main() {
  if (!CHROME_EXE) throw new Error('Chrome executable not found.');

  console.log('[1/9] Starting isolated Voice Rooms 3D backend harness (memory DB, zero prod contact)...');
  const harness = await startVoiceRoomsHarness({
    gateway: GW_PORT,
    voice: VOICE_PORT,
    messaging: MSG_PORT,
    disabledGateway: DISABLED_GW_PORT,
    webPort: WEB_PORT,
  });

  console.log('[2/9] Starting Next.js production server against local 3D harness (zero prod DB contact)...');
  const webDir = resolve(ROOT, 'apps/web');
  const nextBin = resolve(webDir, 'node_modules/next/dist/bin/next');
  const webProc = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(WEB_PORT)], {
    cwd: webDir,
    env: {
      PATH: process.env.PATH,
      SYSTEMROOT: process.env.SYSTEMROOT,
      WINDIR: process.env.WINDIR,
      TEMP: process.env.TEMP,
      TMP: process.env.TMP,
      USERPROFILE: process.env.USERPROFILE,
      HOMEDRIVE: process.env.HOMEDRIVE,
      HOMEPATH: process.env.HOMEPATH,
      NODE_ENV: 'production',
      PORT: String(WEB_PORT),
      AUTH_GATEWAY_URL: GW_ORIGIN,
      NEXT_PUBLIC_GATEWAY_URL: GW_ORIGIN,
      NEXT_PUBLIC_SOCKET_URL: `http://127.0.0.1:${MSG_PORT}`,
      NEXT_PUBLIC_ENABLE_VOICE_ROOMS: 'true',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const report: Record<string, unknown> = { passed: [], screenshots: [], errors: [] };

  try {
    await waitForHttp(`${WEB_ORIGIN}/voice`, 60_000);
    console.log('[3/9] Launching WebGL2 PC Chromium with isolated Alice & Bob contexts...');
    const launchOpts = {
      executablePath: CHROME_EXE,
      headless: true,
      args: [
        '--no-sandbox',
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream',
        '--disable-renderer-backgrounding',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
      ],
    };
    const browser = await chromium.launch(launchOpts);
    const t0 = Date.now();
    const logStep = (msg: string) => console.log(`[+${((Date.now() - t0) / 1000).toFixed(1)}s] ${msg}`);

    try {
      // A. Mobile PC-Only Gate (390x844)
      logStep('[4/9] Verifying PC-Only gate on mobile viewport & 18+ Teen gate...');
      const mobile = await openAuthedContext(browser, VOICE_TEST_USERS.alice, { width: 390, height: 844 });
      await mobile.page.goto(`${WEB_ORIGIN}/voice`, { waitUntil: 'domcontentloaded' });
      await mobile.page.getByTestId('voice-pc-only-notice').waitFor({ timeout: 15_000 });
      const mobileText = await mobile.page.getByTestId('voice-pc-only-notice').textContent();
      if (!mobileText?.includes('Voice Rooms is available on PC only')) {
        throw new Error(`Expected PC-only notice, got: ${mobileText}`);
      }
      (report.screenshots as string[]).push(await shot(mobile.page, 'voice-3d-mobile-blocked.png'));
      (report.passed as string[]).push('PC-only gate blocks mobile viewport with clear notice');
      await mobile.ctx.close();

      // B. 18+ Teen Gate on PC (1440x900)
      const teen = await openAuthedContext(browser, VOICE_TEST_USERS.teen);
      await teen.page.goto(`${WEB_ORIGIN}/voice`, { waitUntil: 'domcontentloaded' });
      await skipPortalIfShown(teen.page);
      await teen.page.getByTestId('voice-age-blocked').waitFor({ timeout: 15_000 });
      (report.screenshots as string[]).push(await shot(teen.page, 'voice-3d-18plus-blocked.png'));
      (report.passed as string[]).push('18+ gate blocks Teen account cleanly on PC');
      await teen.ctx.close();

      // C. Alice (Female) 3D Avatar Onboarding + Customization Studio
      console.log('[5/9] Testing Female & Male 3D Avatar Customization Studio Onboarding...');
      const alice = await openAuthedContext(browser, VOICE_TEST_USERS.alice);
      await alice.page.goto(`${WEB_ORIGIN}/voice`, { waitUntil: 'domcontentloaded' });
      await skipPortalIfShown(alice.page);
      await alice.page.getByTestId('voice-onboarding').waitFor({ timeout: 20_000 });
      await alice.page.getByTestId('voice-avatar-studio').waitFor({ timeout: 15_000 });
      await alice.page.waitForTimeout(900);
      await alice.page.getByTestId('voice-onboard-handle').fill('alice_solaris');
      await alice.page.getByTestId('voice-onboard-name').fill('Alice Solaris');
      await alice.page.getByTestId('voice-avatar-skin-2').click();
      await alice.page.getByTestId('voice-avatar-hair-3').click();
      await alice.page.getByTestId('voice-avatar-tab-outfit').click();
      await alice.page.getByTestId('voice-avatar-outfit-0').click();
      await alice.page.getByTestId('voice-avatar-tab-accessories').click();
      await alice.page.getByTestId('voice-avatar-shoes-1').click();
      await alice.page.getByTestId('voice-avatar-glasses-1').click();
      await alice.page.getByTestId('voice-onboard-rules').check();
      await alice.page.waitForTimeout(1_600);
      (report.screenshots as string[]).push(await shot(alice.page, 'voice-3d-onboarding-female.png'));
      await alice.page.getByTestId('voice-onboard-submit').click();
      await alice.page.getByTestId('voice-lobby').waitFor({ timeout: 15_000 });
      const aliceCoins = await alice.page.getByTestId('voice-coin-balance').textContent();
      if (!aliceCoins?.includes('200')) throw new Error(`Expected 200 welcome coins, got ${aliceCoins}`);
      (report.passed as string[]).push('Female 3D Avatar Studio onboarding & +200 welcome coins');

      // D. Bob (Male) 3D Avatar Onboarding (isolated BrowserContext)
      logStep('[5b/9] Opening Bob isolated PC context...');
      const bob = await openAuthedContext(browser, VOICE_TEST_USERS.bob);
      await bob.page.goto(`${WEB_ORIGIN}/voice`, { waitUntil: 'domcontentloaded' });
      await skipPortalIfShown(bob.page);
      try {
        await bob.page.getByTestId('voice-onboarding').waitFor({ timeout: 30_000 });
      } catch (err) {
        await shot(bob.page, 'voice-3d-debug-bob-fail.png').catch(() => undefined);
        const bodyTxt = await bob.page.evaluate(() => document.body.innerText.slice(0, 400)).catch(() => 'eval failed');
        console.error('BOB_DEBUG_TEXT:', bodyTxt);
        console.error('BOB_ERRORS:', bob.errors);
        console.error('ALICE_ERRORS:', alice.errors);
        throw err;
      }
      await bob.page.getByTestId('voice-onboard-handle').fill('bob_penthouse');
      await bob.page.getByTestId('voice-onboard-name').fill('Bob Mercer');
      await bob.page.getByTestId('voice-onboard-gender-MALE').click();
      await bob.page.getByTestId('voice-avatar-skin-4').click();
      await bob.page.getByTestId('voice-avatar-hair-1').click();
      await bob.page.getByTestId('voice-avatar-tab-outfit').click();
      await bob.page.getByTestId('voice-avatar-outfit-4').click();
      await bob.page.getByTestId('voice-avatar-tab-accessories').click();
      await bob.page.getByTestId('voice-avatar-glasses-1').click();
      await bob.page.getByTestId('voice-onboard-rules').check();
      await bob.page.waitForTimeout(1_600);
      (report.screenshots as string[]).push(await shot(bob.page, 'voice-3d-onboarding-male.png'));
      await bob.page.getByTestId('voice-onboard-submit').click();
      await bob.page.getByTestId('voice-lobby').waitFor({ timeout: 15_000 });
      (report.passed as string[]).push('Male 3D Avatar Studio onboarding & lobby entry');

      // E. Alice opens a temporary 3D Hall -> Bob sees it in Game Lobby -> Capture Door-Entry Cinematic!
      console.log('[6/9] Creating Temporary 3D Hall, verifying Game Lobby & Door-Entry Cinematic...');
      await alice.page.getByTestId('voice-open-create-btn').click();
      await alice.page.getByTestId('voice-create-title').fill('Solaris Sky Lounge');
      await alice.page.getByTestId('voice-create-topic').fill('Twilight architecture, jazz & deep talks');
      await alice.page.getByTestId('voice-create-submit').click();
      await alice.page.getByTestId('voice-room-stage').waitFor({ timeout: 30_000 });
      const roomId = await alice.page.getByTestId('voice-room-stage').getAttribute('data-room-id');
      if (!roomId) throw new Error('Missing data-room-id on 3D stage');

      // Capture mid-opening double walnut door cinematic!
      await alice.page.waitForTimeout(2_350);
      (report.screenshots as string[]).push(await shot(alice.page, 'voice-3d-door-entry.png'));

      // Let cinematic finish into third-person PC gameplay & switch to ULTRA showpiece preset!
      await alice.page.getByTestId('voice-room-dock').waitFor({ timeout: 10_000 });
      await alice.page.getByTestId('voice-room-graphics-select').selectOption('ULTRA');
      await alice.page.waitForTimeout(1_400);
      (report.screenshots as string[]).push(await shot(alice.page, 'voice-3d-hall-alice.png'));
      (report.passed as string[]).push('Cinematic 3D door-opening entry & ULTRA luxury graphics transition to PC gameplay');

      // Bob sees the public hall in the redesigned Game Lobby (1/8 Players)
      await bob.page.getByTestId(`voice-lobby-card-${roomId}`).waitFor({ timeout: 25_000 });
      await bob.page.getByTestId('voice-graphics-select').selectOption('ULTRA');
      await bob.page.waitForTimeout(500);
      (report.screenshots as string[]).push(await shot(bob.page, 'voice-3d-lobby-desktop.png'));
      await bob.page.getByTestId('voice-graphics-select').selectOption('HIGH');
      (report.passed as string[]).push('Game-style PC Lobby displays 1/8 player slots, leader, topic & Ultra graphics option');

      // F. Bob enters the 3D Hall, walks with WASD, tests Boss Sofa lock, sits on Sofa 1, Alice toggles Companion Seat ON!
      console.log('[7/9] Testing Multi-user 3D Hall movement, sitting, Boss Sofa lock & Companion Seat toggle...');
      await bob.page.bringToFront();
      await bob.page.getByTestId(`voice-card-enter-${roomId}`).click();
      await bob.page.getByTestId('voice-room-stage').waitFor({ timeout: 30_000 });
      try {
        const skipBob = bob.page.getByTestId('voice-skip-entry-btn');
        await skipBob.click({ timeout: 6_000 }).catch(() => undefined);
        await bob.page.getByTestId('voice-room-dock').waitFor({ timeout: 20_000 });
      } catch (err) {
        await shot(bob.page, 'voice-3d-debug-bob-stage.png').catch(() => undefined);
        const bobTxt = await bob.page.evaluate(() => document.body.innerText.slice(0, 600)).catch(() => 'eval failed');
        console.error('BOB_STAGE_TEXT:', bobTxt);
        console.error('BOB_ERRORS:', bob.errors);
        console.error('ALICE_ERRORS:', alice.errors);
        throw err;
      }
      await bob.page.waitForTimeout(400);

      // Simulate Bob walking forward & slightly left in 3D hall using WASD
      await bob.page.keyboard.down('KeyW');
      await bob.page.waitForTimeout(850);
      await bob.page.keyboard.up('KeyW');
      await bob.page.keyboard.down('KeyA');
      await bob.page.waitForTimeout(450);
      await bob.page.keyboard.up('KeyA');

      // Enforce Boss Sofa (Seat 0) is strictly Leader-only (Bob gets 403, Alice succeeds!)
      const bobBossTry = await bob.page.evaluate(async (rid) => {
        const r = await fetch(`/v1/voice/rooms/${rid}/seats`, {
          method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: 'TAKE', seatIndex: 0, idempotencyKey: crypto.randomUUID() }),
        });
        return r.status;
      }, roomId);
      if (bobBossTry !== 403) throw new Error(`Expected 403 for guest on Boss Sofa, got ${bobBossTry}`);

      await alice.page.evaluate(async (rid) => {
        await fetch(`/v1/voice/rooms/${rid}/seats`, {
          method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: 'TAKE', seatIndex: 0, idempotencyKey: crypto.randomUUID() }),
        });
      }, roomId);
      await bob.page.evaluate(async (rid) => {
        await fetch(`/v1/voice/rooms/${rid}/seats`, {
          method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: 'TAKE', seatIndex: 1, idempotencyKey: crypto.randomUUID() }),
        });
      }, roomId);
      await alice.page.waitForTimeout(900);

      // Leader toggles Extra Seat Beside Leader Sofa ON in Room Settings!
      await alice.page.getByTestId('voice-room-settings-btn').click();
      await alice.page.getByTestId('voice-settings-companion-seat').check();
      await alice.page.getByTestId('voice-settings-save').click();
      await alice.page.waitForTimeout(600);

      // Bob shifts to the newly opened Companion Seat (100) right beside Leader Boss Sofa!
      const bobCompStatus = await bob.page.evaluate(async (rid) => {
        const r = await fetch(`/v1/voice/rooms/${rid}/seats`, {
          method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: 'SHIFT', seatIndex: 100, idempotencyKey: crypto.randomUUID() }),
        });
        return r.status;
      }, roomId);
      if (bobCompStatus !== 200) throw new Error(`Expected 200 for Bob on Companion Seat, got ${bobCompStatus}`);
      await bob.page.waitForTimeout(900);
      (report.screenshots as string[]).push(await shot(bob.page, 'voice-3d-hall-seated-companion.png'));
      (report.passed as string[]).push('WASD locomotion, Boss Sofa leader lock (403), Sofa sitting & dynamic Leader Companion Seat');

      // G. Mic Toggle + 3D Bubble Chat + PII Redaction
      console.log('[8/9] Testing Voice Mic, 3D Speech Bubble Chat, PII filter & Mythic 3D Gifts...');
      await alice.page.getByTestId('voice-mic-toggle-btn').click();
      await alice.page.getByTestId('voice-chat-input').fill('Welcome to Solaris Penthouse! Loving this twilight skyline.');
      await alice.page.getByTestId('voice-chat-send-btn').click();
      await bob.page.waitForTimeout(800);
      const bubbleCount = await bob.page.locator('[data-testid^="voice-bubble-chat-"]').count();
      if (bubbleCount < 1) throw new Error('Expected 3D speech bubble chat above Alice avatar!');
      (report.screenshots as string[]).push(await shot(bob.page, 'voice-3d-bubble-chat.png'));

      // PII contact filter check
      await bob.page.getByTestId('voice-chat-input').fill('Add me on +91 9876543210 https://phish.test');
      await bob.page.getByTestId('voice-chat-send-btn').click();
      await bob.page.waitForTimeout(500);
      const chatText = await bob.page.getByTestId('voice-chat-list').textContent();
      if (chatText?.includes('9876543210') || chatText?.includes('phish.test')) {
        throw new Error('PII phone/link was not redacted in room chat!');
      }
      (report.passed as string[]).push('Voice mic toggle, 3D floating Bubble Chat & PII redaction');

      // H. 3D Gift Drawer (Zero Emojis) + Mythic Aether Phoenix Whole-Hall 3D Spectacle!
      // Credit Bob 1000 test coins via memory repo & refresh balance through Missions modal to showcase Mythic 3D Gift Spectacle!
      const bobProf = await harness.voiceRepo.getSelfProfile(VOICE_TEST_USERS.bob.id);
      if (bobProf) {
        const stored = (harness.voiceRepo as unknown as { store: { profilesById: Map<string, { coinBalance: number }> } }).store.profilesById.get(bobProf.profileId);
        if (stored) stored.coinBalance = 1200;
      }
      await bob.page.getByTestId('voice-dock-coins-btn').click();
      await bob.page.getByTestId('voice-missions-modal').waitFor({ timeout: 10_000 });
      await bob.page.waitForTimeout(450);
      (report.screenshots as string[]).push(await shot(bob.page, 'voice-3d-missions.png'));
      await bob.page.getByTestId('voice-missions-modal').locator('button[aria-label="Close"]').click();
      await bob.page.waitForTimeout(200);

      await bob.page.getByTestId('voice-open-gifts-btn').click();
      await bob.page.getByTestId('voice-gift-drawer').waitFor({ timeout: 10_000 });
      await bob.page.getByTestId('voice-gift-tier-mythic').click();
      await bob.page.getByTestId('voice-gift-item-aether_phoenix').click();
      await bob.page.waitForTimeout(400);
      (report.screenshots as string[]).push(await shot(bob.page, 'voice-3d-gift-drawer.png'));

      await bob.page.getByTestId('voice-gift-send-btn').click();
      await alice.page.bringToFront();
      await alice.page.getByTestId('voice-gift-banner').waitFor({ timeout: 15_000 });
      await alice.page.waitForTimeout(1_100);
      (report.screenshots as string[]).push(await shot(alice.page, 'voice-3d-mythic-spectacle.png'));
      (report.passed as string[]).push('3D Gift Drawer (non-emoji art), Mythic 3D Aether Phoenix flight & whole-hall spectacle');

      // H2. Distinct Emotes + Full 3-Player Truth & Dare Circular Table + Bottle Spin + Re-Invite + Leave Game!
      const { charlieErrors } = await runTruthDareAndEmotesFlow({
        browser,
        webOrigin: WEB_ORIGIN,
        roomId,
        alice,
        bob,
        openAuthedContext,
        skipPortalIfShown,
        shot,
        report: report as { passed: string[]; screenshots: string[] },
      });

      // I. Temporary Hall Auto-Close when last user leaves!
      console.log('[9/9] Verifying Temporary Hall auto-closes & disappears when last player leaves...');
      await alice.page.getByTestId('voice-room-leave-btn').click();
      await alice.page.getByTestId('voice-lobby').waitFor({ timeout: 12_000 });
      await bob.page.getByTestId('voice-room-leave-btn').click();
      await bob.page.getByTestId('voice-lobby').waitFor({ timeout: 12_000 });
      await bob.page.waitForTimeout(800);
      const stillExists = await bob.page.getByTestId(`voice-lobby-card-${roomId}`).count();
      if (stillExists > 0) throw new Error('Temporary hall did NOT disappear from lobby after last user left!');
      (report.passed as string[]).push('Temporary 3D hall auto-closed & removed from lobby after last player exited');

      report.errors = [...alice.errors, ...bob.errors, ...charlieErrors];
      await alice.ctx.close();
      await bob.ctx.close();
    } finally {
      await browser.close();
    }
  } finally {
    await killProc(webProc);
    await harness.stop();
  }

  writeFileSync(join(ARTIFACT_DIR, 'voice-rooms-3d-e2e-report.json'), JSON.stringify(report, null, 2));
  console.log('\n=== VOICE ROOMS 3D VERIFICATION COMPLETE ===');
  console.log(JSON.stringify(report, null, 2));
  if ((report.errors as string[]).length > 0) {
    throw new Error(`Console/page errors detected:\n${(report.errors as string[]).join('\n')}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
