export interface TurnstileVerificationResult {
  ok: boolean;
  code?: 'CAPTCHA_REQUIRED' | 'CAPTCHA_FAILED' | 'CAPTCHA_UNAVAILABLE';
}

export interface TurnstileVerifier {
  readonly enabled: boolean;
  verify(token: string | undefined, remoteIp?: string): Promise<TurnstileVerificationResult>;
}

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export class CloudflareTurnstileVerifier implements TurnstileVerifier {
  readonly enabled: boolean;

  constructor(private readonly secretKey?: string) {
    this.enabled = typeof secretKey === 'string' && secretKey.trim().length > 0;
  }

  async verify(token: string | undefined, remoteIp?: string): Promise<TurnstileVerificationResult> {
    if (!this.enabled || !this.secretKey) return { ok: true };
    const trimmed = token?.trim();
    if (!trimmed) return { ok: false, code: 'CAPTCHA_REQUIRED' };

    const body = new URLSearchParams({ secret: this.secretKey, response: trimmed });
    if (remoteIp) body.set('remoteip', remoteIp);

    try {
      const response = await fetch(SITEVERIFY_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: AbortSignal.timeout(5_000),
      });
      if (!response.ok) return { ok: false, code: 'CAPTCHA_UNAVAILABLE' };
      const parsed = (await response.json()) as { success?: unknown };
      return parsed.success === true ? { ok: true } : { ok: false, code: 'CAPTCHA_FAILED' };
    } catch {
      return { ok: false, code: 'CAPTCHA_UNAVAILABLE' };
    }
  }
}
