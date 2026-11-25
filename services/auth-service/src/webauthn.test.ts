import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { WebAuthnError, WebAuthnService } from './webauthn.js';

const buildAuthData = (rpId: string, flags: number, signCount: number): Buffer => {
  const rpIdHash = createHash('sha256').update(rpId).digest();
  const tail = Buffer.alloc(5);
  tail.writeUInt8(flags, 0);
  tail.writeUInt32BE(signCount, 1);
  return Buffer.concat([rpIdHash, tail]);
};

const signAssertion = (
  privateKey: ReturnType<typeof generateKeyPairSync>['privateKey'],
  challenge: string,
  origin: string,
  rpId: string,
  flags: number,
  signCount: number,
  algorithm: 'sha256' | null = 'sha256',
  type = 'webauthn.get'
) => {
  const clientDataBytes = Buffer.from(JSON.stringify({ type, challenge, origin }), 'utf8');
  const authData = buildAuthData(rpId, flags, signCount);
  const clientDataHash = createHash('sha256').update(clientDataBytes).digest();
  const signature = sign(algorithm, Buffer.concat([authData, clientDataHash]), privateKey);
  return {
    clientDataJson: clientDataBytes.toString('base64url'),
    authenticatorData: authData.toString('base64url'),
    signature: signature.toString('base64url')
  };
};

describe('WebAuthnService', () => {
  const service = new WebAuthnService({ rpId: 'localhost', origin: 'http://localhost:3000' });

  it('generates distinct random base64url challenges', () => {
    const first = service.generateChallenge();
    const second = service.generateChallenge();
    expect(first).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(first).not.toBe(second);
  });

  it('validates PEM and base64url DER SPKI public keys during registration', () => {
    const { publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const pem = publicKey.export({ type: 'spki', format: 'pem' }) as string;
    const derBase64Url = (publicKey.export({ type: 'spki', format: 'der' }) as Buffer).toString('base64url');
    expect(service.verifyRegistration({ credentialId: 'cred-12345678', publicKey: pem, deviceName: 'Laptop' })).toEqual({
      credentialId: 'cred-12345678',
      publicKey: pem.trim(),
      deviceName: 'Laptop'
    });
    expect(service.verifyRegistration({ credentialId: 'cred-12345678', publicKey: derBase64Url }).credentialId).toBe('cred-12345678');
    expect(() => service.verifyRegistration({ credentialId: 'cred-12345678', publicKey: 'not-a-key' })).toThrow(WebAuthnError);
  });

  it('verifies EC P-256 and Ed25519 assertions and detects replay or tampering', () => {
    const ec = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const ecPub = ec.publicKey.export({ type: 'spki', format: 'pem' }) as string;
    const challenge = service.generateChallenge();
    const valid = signAssertion(ec.privateKey, challenge, 'http://localhost:3000', 'localhost', 0x01, 5);
    expect(service.verifyAssertion({
      credentialId: 'cred-ec-1234',
      challenge,
      publicKey: ecPub,
      storedCounter: 4,
      ...valid
    })).toEqual({ verified: true, newCounter: 5 });

    const ed = generateKeyPairSync('ed25519');
    const edPub = (ed.publicKey.export({ type: 'spki', format: 'der' }) as Buffer).toString('base64url');
    const validEd = signAssertion(ed.privateKey, challenge, 'http://localhost:3000', 'localhost', 0x05, 0, null);
    expect(service.verifyAssertion({
      credentialId: 'cred-ed-1234',
      challenge,
      publicKey: edPub,
      storedCounter: 0,
      ...validEd
    })).toEqual({ verified: true, newCounter: 0 });

    expect(() => service.verifyAssertion({
      credentialId: 'cred-ec-1234',
      challenge,
      publicKey: ecPub,
      storedCounter: 5,
      ...valid
    })).toThrow(/signCount/);

    const wrongOrigin = signAssertion(ec.privateKey, challenge, 'https://evil.example', 'localhost', 0x01, 6);
    expect(() => service.verifyAssertion({ credentialId: 'cred-ec-1234', challenge, publicKey: ecPub, storedCounter: 0, ...wrongOrigin })).toThrow(/origin/);

    const wrongRp = signAssertion(ec.privateKey, challenge, 'http://localhost:3000', 'evil.example', 0x01, 6);
    expect(() => service.verifyAssertion({ credentialId: 'cred-ec-1234', challenge, publicKey: ecPub, storedCounter: 0, ...wrongRp })).toThrow(/rpIdHash/);

    const noPresence = signAssertion(ec.privateKey, challenge, 'http://localhost:3000', 'localhost', 0x00, 6);
    expect(() => service.verifyAssertion({ credentialId: 'cred-ec-1234', challenge, publicKey: ecPub, storedCounter: 0, ...noPresence })).toThrow(/presence/);

    expect(() => service.verifyAssertion({
      credentialId: 'cred-ec-1234',
      challenge,
      publicKey: ecPub,
      storedCounter: 0,
      ...valid,
      signature: Buffer.from('bad-signature').toString('base64url')
    })).toThrow(/signature/);
  });
});
