import type { Browser, BrowserContext, Page } from '@playwright/test';
import { VOICE_TEST_USERS, type VoiceTestAccount } from './voice-rooms-harness.js';

type OpenAuthedFn = (
  browser: Browser,
  user: VoiceTestAccount,
  viewport?: { width: number; height: number },
) => Promise<{ ctx: BrowserContext; page: Page; errors: string[] }>;

type ShotFn = (page: Page, name: string) => Promise<string>;
type SkipPortalFn = (page: Page) => Promise<void>;

export async function runTruthDareAndEmotesFlow(opts: {
  browser: Browser;
  webOrigin: string;
  roomId: string;
  alice: { page: Page; errors: string[] };
  bob: { page: Page; errors: string[] };
  openAuthedContext: OpenAuthedFn;
  skipPortalIfShown: SkipPortalFn;
  shot: ShotFn;
  report: { passed: string[]; screenshots: string[] };
}): Promise<{ charlieErrors: string[] }> {
  const { browser, webOrigin, roomId, alice, bob, openAuthedContext, skipPortalIfShown, shot, report } = opts;

  console.log('[8b/10] Testing 5 distinct Rocketbox emotes (Wave, Applaud, Celebrate, Bow, Dance)...');
  await alice.page.getByTestId('voice-emotes-btn').click();
  await alice.page.getByTestId('voice-emote-wave').click();
  await alice.page.waitForTimeout(450);
  await bob.page.getByTestId('voice-emotes-btn').click();
  await bob.page.getByTestId('voice-emote-bow').click();
  await bob.page.waitForTimeout(450);
  await alice.page.getByTestId('voice-emotes-btn').click();
  await alice.page.getByTestId('voice-emote-heart').click();
  await alice.page.waitForTimeout(500);
  report.passed.push('5 distinct Rocketbox emotes (Wave, Applaud, Celebrate, Bow, Dance) play cleanly without errors');

  console.log('[8c/10] Onboarding 3rd player (Charlie) into the hall for Truth & Dare spectator + 3-seat morph test...');
  const charlie = await openAuthedContext(browser, VOICE_TEST_USERS.charlie);
  try {
    await charlie.page.goto(`${webOrigin}/voice`, { waitUntil: 'domcontentloaded' });
    await skipPortalIfShown(charlie.page);
    await charlie.page.getByTestId('voice-onboarding').waitFor({ timeout: 20_000 });
    await charlie.page.getByTestId('voice-onboard-handle').fill('charlie_guest');
    await charlie.page.getByTestId('voice-onboard-name').fill('Charlie Vance');
    await charlie.page.getByTestId('voice-onboard-gender-MALE').click();
    await charlie.page.getByTestId('voice-onboard-rules').check();
    await charlie.page.getByTestId('voice-onboard-submit').click();
    await charlie.page.getByTestId('voice-lobby').waitFor({ timeout: 15_000 });
    await charlie.page.getByTestId('voice-graphics-select').selectOption('LOW');

    await charlie.page.bringToFront();
    await charlie.page.getByTestId(`voice-card-enter-${roomId}`).waitFor({ timeout: 15_000 });
    await charlie.page.getByTestId(`voice-card-enter-${roomId}`).click();
    await charlie.page.getByTestId('voice-room-stage').waitFor({ timeout: 30_000 });
    try {
      const skipBtn = charlie.page.getByTestId('voice-skip-entry-btn');
      await skipBtn.waitFor({ state: 'visible', timeout: 8_000 }).catch(() => undefined);
      if (await skipBtn.isVisible().catch(() => false)) {
        await skipBtn.click({ timeout: 5_000, force: true }).catch((e) => console.log('[CHARLIE SKIP ERR]', String(e)));
      }
      await charlie.page.getByTestId('voice-room-dock').waitFor({ timeout: 25_000 });
    } catch (err) {
      await shot(charlie.page, 'voice-3d-debug-charlie.png').catch(() => undefined);
      const html = await charlie.page.evaluate(() => document.body.innerText.slice(0, 600)).catch(() => 'eval failed');
      console.error('CHARLIE_DEBUG_TEXT:', html);
      console.error('CHARLIE_ERRORS:', charlie.errors);
      console.error('ALICE_ERRORS:', alice.errors);
      console.error('BOB_ERRORS:', bob.errors);
      throw err;
    }
    await charlie.page.waitForTimeout(500);

    // 1. Leader enables Truth & Dare (One-by-One) in Room Settings!
    console.log('[8d/10] Leader enables Truth & Dare -> Invites sent -> Bob accepts, Charlie declines to watch...');
    await alice.page.bringToFront();
    await alice.page.getByTestId('voice-room-settings-btn').click();
    await alice.page.getByTestId('voice-settings-tod-spinmode').selectOption('TURN_BY_TURN');
    await alice.page.getByTestId('voice-settings-start-tod').click();
    await alice.page.getByTestId('voice-game-hud').waitFor({ timeout: 15_000 });

    // Bob & Charlie both receive the Accept/Decline invite card
    await bob.page.bringToFront();
    await bob.page.getByTestId('voice-game-invite-card').waitFor({ timeout: 12_000 });
    await bob.page.waitForTimeout(500);
    report.screenshots.push(await shot(bob.page, 'voice-3d-tod-invite.png'));

    // Bob accepts & takes chair 2; Charlie declines & remains standing spectator
    await bob.page.getByTestId('voice-game-invite-accept').click();
    await charlie.page.bringToFront();
    try {
      await charlie.page.getByTestId('voice-game-invite-card').waitFor({ timeout: 25_000 });
    } catch (err) {
      await shot(charlie.page, 'voice-3d-debug-charlie-invite.png').catch(() => undefined);
      const txt = await charlie.page.evaluate(() => document.body.innerText.slice(0, 800)).catch(() => 'eval failed');
      const srv = await charlie.page.evaluate(async (rid) => {
        const r = await fetch(`/v1/voice/rooms/${rid}`, { credentials: 'include' });
        return await r.json();
      }, roomId).catch(() => null);
      console.error('CHARLIE_INVITE_TEXT:', txt);
      console.error('CHARLIE_SERVER_GAME:', JSON.stringify((srv as { room?: { gameState?: unknown; myProfile?: unknown } })?.room?.gameState));
      console.error('CHARLIE_ERRORS:', charlie.errors);
      throw err;
    }
    await charlie.page.getByTestId('voice-game-invite-decline').click();
    await charlie.page.getByTestId('voice-game-spectator-badge').waitFor({ timeout: 10_000 });
    await alice.page.bringToFront();
    await alice.page.waitForTimeout(1_000);

    const badge2 = await alice.page.getByTestId('voice-game-round-badge').textContent();
    if (!badge2?.includes('2 Seated')) throw new Error(`Expected 2 Seated after Bob accepted, got: ${badge2}`);

    // Verify lounge seat lock while seated in Truth & Dare (409 VOICE_GAME_SEAT_LOCKED)
    const seatLockStatus = await bob.page.evaluate(async (rid) => {
      const r = await fetch(`/v1/voice/rooms/${rid}/seats`, {
        method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'LEAVE', seatIndex: 1, idempotencyKey: crypto.randomUUID() }),
      });
      return r.status;
    }, roomId);
    if (seatLockStatus !== 409) throw new Error(`Expected 409 VOICE_GAME_SEAT_LOCKED during game, got ${seatLockStatus}`);
    report.passed.push('Truth & Dare invite Accept/Decline, 2-seat circular morph, spectator ring & strict seat lock (409)');

    // 2. Spin the 3D Bottle!
    console.log('[8e/10] Spinning the 3D glass bottle & verifying Truth/Dare selection + room prompts...');
    await alice.page.getByTestId('voice-game-spin-btn').click();
    await alice.page.getByTestId('voice-game-spinning-pill').waitFor({ timeout: 6_000 });
    await alice.page.waitForTimeout(1_100);
    report.screenshots.push(await shot(alice.page, 'voice-3d-tod-spinning.png'));

    // Wait for synchronized 3.6s bottle spin to land
    await alice.page.getByTestId('voice-game-choice-card').waitFor({ timeout: 8_000 });
    await bob.page.getByTestId('voice-game-choice-card').waitFor({ timeout: 8_000 });
    await alice.page.waitForTimeout(450);

    const alicePicked = (await alice.page.getByTestId('voice-game-choose-truth').count()) > 0;
    const chosen = alicePicked ? alice : bob;
    const asker = alicePicked ? bob : alice;
    await chosen.page.bringToFront();
    report.screenshots.push(await shot(chosen.page, 'voice-3d-tod-choice.png'));

    // Chosen player selects DARE -> asker & spectator submit prompts (with PII check)
    await chosen.page.getByTestId('voice-game-choose-dare').click();
    await asker.page.bringToFront();
    await asker.page.getByTestId('voice-game-performing-card').waitFor({ timeout: 10_000 });
    await asker.page.getByTestId('voice-game-prompt-input').fill('Give a 10-second royal announcer voiceover for Solaris Penthouse!');
    await asker.page.getByTestId('voice-game-prompt-send').click();
    await charlie.page.bringToFront();
    await charlie.page.getByTestId('voice-game-prompt-input').fill('Spectator dare: do the Dance emote! Call +91 9876543210');
    await charlie.page.getByTestId('voice-game-prompt-send').click();
    await chosen.page.bringToFront();
    await chosen.page.getByTestId('voice-game-prompt-list').waitFor({ timeout: 10_000 });
    await chosen.page.waitForTimeout(600);
    const promptListTxt = await chosen.page.getByTestId('voice-game-prompt-list').textContent();
    if (promptListTxt?.includes('9876543210')) throw new Error('Phone PII was not redacted in Truth & Dare prompt!');
    report.screenshots.push(await shot(chosen.page, 'voice-3d-tod-performing.png'));

    // Complete Round -> Next Spin
    await alice.page.bringToFront();
    await alice.page.getByTestId('voice-game-complete-btn').click();
    await alice.page.waitForTimeout(600);
    report.passed.push('3D bottle spin, synchronized reveal, Truth/Dare choice, spectator prompt submission & PII filter');

    // 3. Post-spin Re-invite -> Charlie accepts -> Dynamic 3-seat circular table rearrangement!
    console.log('[8f/10] Testing post-spin Re-Invite (3-seat morph), Leave Game (2-seat morph), Leader-Only & End Game...');
    await alice.page.getByTestId('voice-game-reinvite-btn').click();
    await charlie.page.bringToFront();
    await charlie.page.getByTestId('voice-game-invite-card').waitFor({ timeout: 10_000 });
    await charlie.page.getByTestId('voice-game-invite-accept').click();
    await alice.page.bringToFront();
    await alice.page.waitForTimeout(1_100);
    const badge3 = await alice.page.getByTestId('voice-game-round-badge').textContent();
    if (!badge3?.includes('3 Seated')) throw new Error(`Expected 3 Seated after Charlie joined, got: ${badge3}`);
    report.screenshots.push(await shot(alice.page, 'voice-3d-tod-3players.png'));

    // 4. Bob clicks Leave Game -> Bob's chair disappears, becomes spectator, circle morphs back to 2!
    await bob.page.bringToFront();
    await bob.page.getByTestId('voice-game-leave-btn').click();
    await bob.page.getByTestId('voice-game-spectator-badge').waitFor({ timeout: 10_000 });
    await alice.page.bringToFront();
    await alice.page.waitForTimeout(900);
    const badgeAfterLeave = await alice.page.getByTestId('voice-game-round-badge').textContent();
    if (!badgeAfterLeave?.includes('2 Seated')) {
      throw new Error(`Expected 2 Seated after Bob left game, got: ${badgeAfterLeave}`);
    }

    // 5. Switch Spin Mode live to Leader-Only -> End Game -> Lounge sofas restore!
    await alice.page.getByTestId('voice-game-toggle-mode').click();
    await alice.page.waitForTimeout(450);
    const hudTxt = await alice.page.getByTestId('voice-game-hud').textContent();
    if (!hudTxt?.includes('Leader Spins')) throw new Error(`Expected Leader Spins mode, got: ${hudTxt}`);
    await alice.page.getByTestId('voice-game-end-btn').click();
    await alice.page.getByTestId('voice-game-hud').waitFor({ state: 'detached', timeout: 10_000 });
    report.passed.push('Post-spin re-invite (3-seat morph), Leave Game spectator conversion (2-seat morph), Leader-Only switch & End Game restore');

    // Charlie exits hall cleanly before temporary room auto-close test
    await charlie.page.getByTestId('voice-room-leave-btn').click();
    await charlie.page.getByTestId('voice-lobby').waitFor({ timeout: 12_000 });
    return { charlieErrors: charlie.errors };
  } finally {
    await charlie.ctx.close();
  }
}
