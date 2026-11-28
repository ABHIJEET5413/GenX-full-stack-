import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { TurnCredentialService } from './turn.js';

describe('TurnCredentialService (Anti-requirement #6: STUN-only WebRTC forbidden)', () => {
  it('always includes TURN servers with HMAC-SHA1 time-limited credentials', () => {
    const fixedNow = new Date('2026-11-26T00:00:00.000Z');
    const secret = 'test-coturn-shared-secret-key';
    const service = new TurnCredentialService(
      ['turn:turn.genx.local:3478?transport=udp', 'turns:turn.genx.local:5349?transport=tcp'],
      secret,
      ['stun:stun.l.google.com:19302'],
      3600,
      () => fixedNow,
    );

    const cfg = service.issueFor('user-123');
    const turnEntry = cfg.iceServers.find((s) => s.urls.some((u) => u.startsWith('turn')));
    expect(turnEntry).toBeDefined();
    expect(turnEntry?.username).toBe(`${Math.floor(fixedNow.getTime() / 1000) + 3600}:user-123`);
    const expectedHmac = createHmac('sha1', secret).update(turnEntry!.username!).digest('base64');
    expect(turnEntry?.credential).toBe(expectedHmac);
    expect(cfg.ttlSeconds).toBe(3600);
  });

  it('uses static TURN_URL, TURN_USERNAME, TURN_CREDENTIAL when provided', () => {
    const service = new TurnCredentialService(
      ['turn:localhost:3478'],
      'unused-fallback-secret-length-ok',
      ['stun:stun.l.google.com:19302'],
      3600,
      undefined,
      { urls: ['turn:global.relay.metered.ca:80', 'turns:global.relay.metered.ca:443?transport=tcp'], username: 'staticUser', credential: 'staticPass' },
    );
    const cfg = service.issueFor('user-1');
    const turnEntry = cfg.iceServers.find((s) => s.username === 'staticUser');
    expect(turnEntry?.credential).toBe('staticPass');
    expect(turnEntry?.urls).toContain('turns:global.relay.metered.ca:443?transport=tcp');
  });

  it('rejects constructing without TURN URLs', () => {
    expect(() => new TurnCredentialService([], 'test-coturn-shared-secret-key')).toThrow('TURN_URL_REQUIRED');
  });
});
