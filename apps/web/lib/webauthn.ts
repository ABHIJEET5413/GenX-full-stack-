import type {
  PasskeyAuthenticationOptions,
  PasskeyLoginFinishInput,
  PasskeyRegisterFinishInput,
  PasskeyRegistrationOptions,
} from './gateway';

const toBase64Url = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};

const fromBase64Url = (value: string): ArrayBuffer => {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
};

export function isWebAuthnSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.PublicKeyCredential !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.credentials !== 'undefined'
  );
}

export async function createPasskeyCredential(
  options: PasskeyRegistrationOptions,
  deviceName?: string,
): Promise<PasskeyRegisterFinishInput> {
  if (!isWebAuthnSupported()) {
    throw new Error('Passkeys are not supported in this browser.');
  }
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge: fromBase64Url(options.challenge),
      rp: options.rp,
      user: {
        id: new TextEncoder().encode(options.user.id),
        name: options.user.name,
        displayName: options.user.displayName,
      },
      pubKeyCredParams: options.pubKeyCredParams,
      timeout: options.timeout,
      attestation: options.attestation,
    },
  });
  if (!(credential instanceof PublicKeyCredential)) {
    throw new Error('Passkey creation was cancelled.');
  }
  const response = credential.response as AuthenticatorAttestationResponse;
  const spkiBuffer = typeof response.getPublicKey === 'function' ? response.getPublicKey() : null;
  if (!spkiBuffer) {
    throw new Error('This browser could not export a passkey public key.');
  }
  const transports = typeof response.getTransports === 'function' ? response.getTransports() : undefined;
  return {
    credentialId: credential.id,
    publicKey: toBase64Url(spkiBuffer),
    ...(transports?.length ? { transports } : {}),
    ...(deviceName?.trim() ? { deviceName: deviceName.trim() } : {}),
  };
}

export async function getPasskeyAssertion(
  options: PasskeyAuthenticationOptions,
): Promise<PasskeyLoginFinishInput> {
  if (!isWebAuthnSupported()) {
    throw new Error('Passkeys are not supported in this browser.');
  }
  const credential = await navigator.credentials.get({
    publicKey: {
      challenge: fromBase64Url(options.challenge),
      rpId: options.rpId,
      timeout: options.timeout,
      userVerification: options.userVerification,
      allowCredentials: options.allowCredentials.map((item) => ({
        type: item.type,
        id: fromBase64Url(item.id),
      })),
    },
  });
  if (!(credential instanceof PublicKeyCredential)) {
    throw new Error('Passkey sign-in was cancelled.');
  }
  const response = credential.response as AuthenticatorAssertionResponse;
  return {
    credentialId: credential.id,
    challenge: options.challenge,
    signature: toBase64Url(response.signature),
    clientDataJson: toBase64Url(response.clientDataJSON),
    authenticatorData: toBase64Url(response.authenticatorData),
  };
}
