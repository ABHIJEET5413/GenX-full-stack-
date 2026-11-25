import { describe, expect, it } from 'vitest';
import { TotpService } from './totp.js';

describe('TOTP', () => {
  it('encrypts a secret and accepts only the current time-step code', () => {
    const service = new TotpService('a-long-development-secret-that-is-not-for-production');
    const secret = 'JBSWY3DPEHPK3PXP'; const time = 1_700_000_000_000;
    const encrypted = service.encrypt(secret);
    expect(encrypted).not.toContain(secret);
    expect(service.verify(encrypted, service.code(secret, time), time)).toBe(true);
    expect(service.verify(encrypted, '000000', time)).toBe(false);
  });
});
