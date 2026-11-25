import { createHash, createPublicKey, randomBytes, timingSafeEqual, verify, type KeyObject } from 'node:crypto';

export type WebAuthnConfig = {
  rpId: string;
  origin: string;
  rpName?: string;
  enabled?: boolean;
};

export type RegistrationInput = {
  credentialId: string;
  publicKey: string;
  transports?: readonly string[] | undefined;
  deviceName?: string | undefined;
};

export type AssertionInput = {
  credentialId: string;
  challenge: string;
  signature: string;
  clientDataJson: string;
  authenticatorData: string;
  publicKey: string;
  storedCounter: number;
};

export class WebAuthnError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
    this.name = 'WebAuthnError';
  }
}

const ALLOWED_KEY_TYPES = new Set(['ec', 'rsa', 'ed25519', 'ed448']);
const BASE64_PATTERN = /^[A-Za-z0-9+/=_-]+$/;

const decodeEncodedBytes = (value: string, label: string): Buffer => {
  const trimmed = value.trim();
  if (!trimmed || !BASE64_PATTERN.test(trimmed)) {
    throw new WebAuthnError(`WEBAUTHN_${label}_INVALID`, `Invalid base64/base64url encoding for ${label}`);
  }
  const encoding = trimmed.includes('+') || trimmed.includes('/') || trimmed.includes('=') ? 'base64' : 'base64url';
  const bytes = Buffer.from(trimmed, encoding);
  if (bytes.length === 0) throw new WebAuthnError(`WEBAUTHN_${label}_INVALID`, `Empty ${label} bytes`);
  return bytes;
};

const decodeClientDataBytes = (clientDataJson: string): Buffer => {
  const trimmed = clientDataJson.trim();
  if (trimmed.startsWith('{')) return Buffer.from(trimmed, 'utf8');
  return decodeEncodedBytes(trimmed, 'CLIENT_DATA');
};

const safeEqual = (left: Buffer, right: Buffer): boolean =>
  left.length === right.length && timingSafeEqual(left, right);

/** Parses SPKI PEM or base64/base64url SPKI DER public keys used by WebAuthn credentials. */
export const parsePublicKey = (publicKeyInput: string): KeyObject => {
  const trimmed = publicKeyInput.trim();
  if (!trimmed) throw new WebAuthnError('WEBAUTHN_PUBLIC_KEY_INVALID', 'Public key is required');
  let keyObject: KeyObject;
  try {
    keyObject = trimmed.startsWith('-----BEGIN ')
      ? createPublicKey({ key: trimmed, format: 'pem' })
      : createPublicKey({ key: decodeEncodedBytes(trimmed, 'PUBLIC_KEY'), format: 'der', type: 'spki' });
  } catch (error: unknown) {
    if (error instanceof WebAuthnError) throw error;
    throw new WebAuthnError('WEBAUTHN_PUBLIC_KEY_INVALID', 'Public key must be valid SPKI PEM or DER');
  }
  if (keyObject.type !== 'public' || !ALLOWED_KEY_TYPES.has(keyObject.asymmetricKeyType ?? '')) {
    throw new WebAuthnError('WEBAUTHN_PUBLIC_KEY_INVALID', 'Unsupported passkey public key algorithm');
  }
  return keyObject;
};

/** Verifies WebAuthn challenges, registration payloads, and authentication assertions via node:crypto. */
export class WebAuthnService {
  readonly rpId: string;
  readonly origin: string;
  readonly rpName: string;
  readonly enabled: boolean;

  constructor(config: WebAuthnConfig) {
    this.rpId = config.rpId;
    this.origin = config.origin;
    this.rpName = config.rpName ?? 'GenX';
    this.enabled = config.enabled ?? true;
  }

  generateChallenge(byteLength = 32): string {
    return randomBytes(byteLength).toString('base64url');
  }

  createRegistrationOptions(userId: string, challenge: string) {
    return {
      challenge,
      rp: { id: this.rpId, name: this.rpName },
      user: { id: userId, name: userId, displayName: userId },
      pubKeyCredParams: [
        { type: 'public-key' as const, alg: -7 },
        { type: 'public-key' as const, alg: -257 }
      ],
      timeout: 300_000,
      attestation: 'none' as const
    };
  }

  createAuthenticationOptions(challenge: string, credentialIds: readonly string[] = []) {
    return {
      challenge,
      rpId: this.rpId,
      timeout: 300_000,
      userVerification: 'preferred' as const,
      allowCredentials: credentialIds.map((id) => ({ type: 'public-key' as const, id }))
    };
  }

  verifyRegistration(input: RegistrationInput): { credentialId: string; publicKey: string; deviceName?: string } {
    const credentialId = input.credentialId.trim();
    if (credentialId.length < 8 || !BASE64_PATTERN.test(credentialId)) {
      throw new WebAuthnError('WEBAUTHN_CREDENTIAL_ID_INVALID', 'Passkey credentialId is invalid');
    }
    parsePublicKey(input.publicKey);
    const deviceName = input.deviceName?.trim();
    return { credentialId, publicKey: input.publicKey.trim(), ...(deviceName ? { deviceName } : {}) };
  }

  verifyAssertion(input: AssertionInput): { verified: true; newCounter: number } {
    const clientDataBytes = decodeClientDataBytes(input.clientDataJson);
    let clientData: unknown;
    try {
      clientData = JSON.parse(clientDataBytes.toString('utf8'));
    } catch {
      throw new WebAuthnError('WEBAUTHN_CLIENT_DATA_INVALID', 'clientDataJson is not valid JSON');
    }
    if (typeof clientData !== 'object' || clientData === null) {
      throw new WebAuthnError('WEBAUTHN_CLIENT_DATA_INVALID', 'clientDataJson must be a JSON object');
    }
    const record = clientData as Record<string, unknown>;
    if (record.type !== 'webauthn.get') {
      throw new WebAuthnError('WEBAUTHN_TYPE_INVALID', 'WebAuthn assertion type must be webauthn.get');
    }
    if (typeof record.challenge !== 'string' || !safeEqual(Buffer.from(record.challenge), Buffer.from(input.challenge))) {
      throw new WebAuthnError('WEBAUTHN_CHALLENGE_MISMATCH', 'WebAuthn assertion challenge mismatch');
    }
    if (record.origin !== this.origin) {
      throw new WebAuthnError('WEBAUTHN_ORIGIN_MISMATCH', 'WebAuthn assertion origin mismatch');
    }

    const authData = decodeEncodedBytes(input.authenticatorData, 'AUTHENTICATOR_DATA');
    if (authData.length < 37) {
      throw new WebAuthnError('WEBAUTHN_AUTHENTICATOR_DATA_INVALID', 'authenticatorData must be at least 37 bytes');
    }
    const expectedRpIdHash = createHash('sha256').update(this.rpId).digest();
    if (!safeEqual(authData.subarray(0, 32), expectedRpIdHash)) {
      throw new WebAuthnError('WEBAUTHN_RP_MISMATCH', 'WebAuthn rpIdHash mismatch');
    }
    const flags = authData[32] ?? 0;
    if ((flags & 0x01) === 0) {
      throw new WebAuthnError('WEBAUTHN_USER_PRESENCE_REQUIRED', 'User presence flag must be set');
    }
    const signCount = authData.readUInt32BE(33);
    if ((input.storedCounter > 0 || signCount > 0) && signCount <= input.storedCounter) {
      throw new WebAuthnError('WEBAUTHN_COUNTER_REPLAY', 'Authenticator signCount did not advance');
    }

    const signature = decodeEncodedBytes(input.signature, 'SIGNATURE');
    const keyObject = parsePublicKey(input.publicKey);
    const clientDataHash = createHash('sha256').update(clientDataBytes).digest();
    const signedData = Buffer.concat([authData, clientDataHash]);
    const algorithm = keyObject.asymmetricKeyType === 'ed25519' || keyObject.asymmetricKeyType === 'ed448' ? null : 'sha256';
    if (!verify(algorithm, signedData, keyObject, signature)) {
      throw new WebAuthnError('WEBAUTHN_SIGNATURE_INVALID', 'Passkey assertion signature is invalid');
    }
    return { verified: true, newCounter: signCount };
  }
}
