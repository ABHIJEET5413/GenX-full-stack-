import { SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';
import { AccessVerifier } from './access-verifier.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
describe('access verifier', () => {
  it('accepts a valid Bearer token and rejects a forged value', async () => {
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const verifier = new AccessVerifier(secret);
    await expect(verifier.subject(`Bearer ${token}`)).resolves.toBe('123e4567-e89b-12d3-a456-426614174000');
    await expect(verifier.subject('Bearer forged')).resolves.toBeUndefined();
  });
});
