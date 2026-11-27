import type { AuthConfig } from './config.js';

export interface VerificationEmailDelivery {
  send(input: { to: string; verificationUrl: string }): Promise<void>;
  sendOtp?(input: { to: string; code: string; expiresMinutes: number }): Promise<void>;
}

export type StructuredEmailLog = {
  event: string;
  type: 'verify-email' | 'email-otp';
  mode: 'mailpit' | 'console';
  to: string;
  verificationUrl?: string;
  code?: string;
  expiresMinutes?: number;
  timestamp: string;
};

type EmailLogSink = (entry: StructuredEmailLog) => void;
const defaultLogSink: EmailLogSink = (entry) => {
  console.info(JSON.stringify(entry));
};

export class HttpVerificationEmailDelivery implements VerificationEmailDelivery {
  constructor(
    private readonly endpoint: string,
    private readonly authorization?: string,
    private readonly fromEmail = 'GenX <onboarding@resend.dev>'
  ) {}
  async send(input: { to: string; verificationUrl: string }): Promise<void> {
    const isResend = new URL(this.endpoint).hostname === 'api.resend.com';
    const payload = isResend
      ? {
          from: this.fromEmail,
          to: [input.to],
          subject: 'Verify your GenX email',
          text: `Verify your GenX email: ${input.verificationUrl}`,
          html: `<p>Welcome to GenX! Verify your email by opening <a href="${input.verificationUrl}">this link</a>.</p>`
        }
      : { type: 'verify-email', ...input };

    await this.dispatch(payload);
  }

  async sendOtp(input: { to: string; code: string; expiresMinutes: number }): Promise<void> {
    const isResend = new URL(this.endpoint).hostname === 'api.resend.com';
    const payload = isResend
      ? {
          from: this.fromEmail,
          to: [input.to],
          subject: 'Your GenX verification code',
          text: `Your GenX verification code is ${input.code}. It expires in ${input.expiresMinutes} minutes.`,
          html: `<p>Your GenX verification code is <strong>${input.code}</strong>.</p><p>It expires in ${input.expiresMinutes} minutes.</p>`
        }
      : { type: 'email-otp', ...input };

    await this.dispatch(payload);
  }

  private async dispatch(payload: Record<string, unknown>): Promise<void> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(this.authorization ? { authorization: this.authorization } : {}) },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('EMAIL_DELIVERY_FAILED');
  }
}

/** Sends verification emails to Mailpit HTTP API or logs structured delivery metadata in dev. */
export class MailpitVerificationEmailDelivery implements VerificationEmailDelivery {
  constructor(
    private readonly endpoint?: string,
    private readonly fromEmail = 'no-reply@genx.local',
    private readonly log: EmailLogSink = defaultLogSink
  ) {}

  async send(input: { to: string; verificationUrl: string }): Promise<void> {
    if (!this.endpoint) {
      this.log({
        event: 'auth.email.mailpit_fallback',
        type: 'verify-email',
        mode: 'mailpit',
        to: input.to,
        verificationUrl: input.verificationUrl,
        timestamp: new Date().toISOString()
      });
      return;
    }
    const target = new URL(this.endpoint);
    if (target.pathname === '/' || target.pathname === '') target.pathname = '/api/v1/send';
    const response = await fetch(target.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        From: { Email: this.fromEmail, Name: 'GenX' },
        To: [{ Email: input.to }],
        Subject: 'Verify your GenX email',
        Text: `Verify your email: ${input.verificationUrl}`,
        HTML: `<p>Verify your email by opening <a href="${input.verificationUrl}">this link</a>.</p>`
      })
    });
    if (!response.ok) throw new Error('MAILPIT_DELIVERY_FAILED');
  }

  async sendOtp(input: { to: string; code: string; expiresMinutes: number }): Promise<void> {
    if (!this.endpoint) {
      this.log({
        event: 'auth.email.otp_mailpit_fallback',
        type: 'email-otp',
        mode: 'mailpit',
        to: input.to,
        code: input.code,
        expiresMinutes: input.expiresMinutes,
        timestamp: new Date().toISOString()
      });
      return;
    }
    const target = new URL(this.endpoint);
    if (target.pathname === '/' || target.pathname === '') target.pathname = '/api/v1/send';
    const response = await fetch(target.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        From: { Email: this.fromEmail, Name: 'GenX' },
        To: [{ Email: input.to }],
        Subject: 'Your GenX verification code',
        Text: `Your GenX verification code is ${input.code}. It expires in ${input.expiresMinutes} minutes.`,
        HTML: `<p>Your GenX verification code is <strong>${input.code}</strong>. It expires in ${input.expiresMinutes} minutes.</p>`
      })
    });
    if (!response.ok) throw new Error('MAILPIT_DELIVERY_FAILED');
  }
}

/** Logs structured verification email delivery events when external email delivery is unavailable in dev. */
export class ConsoleFallbackEmailDelivery implements VerificationEmailDelivery {
  constructor(private readonly log: EmailLogSink = defaultLogSink) {}

  async send(input: { to: string; verificationUrl: string }): Promise<void> {
    this.log({
      event: 'auth.email.console_fallback',
      type: 'verify-email',
      mode: 'console',
      to: input.to,
      verificationUrl: input.verificationUrl,
      timestamp: new Date().toISOString()
    });
  }

  async sendOtp(input: { to: string; code: string; expiresMinutes: number }): Promise<void> {
    this.log({
      event: 'auth.email.otp_console_fallback',
      type: 'email-otp',
      mode: 'console',
      to: input.to,
      code: input.code,
      expiresMinutes: input.expiresMinutes,
      timestamp: new Date().toISOString()
    });
  }
}

export const createVerificationEmailDelivery = (config: AuthConfig): VerificationEmailDelivery | undefined => {
  if (config.AUTH_EMAIL_MODE === 'disabled') return undefined;
  if (config.AUTH_EMAIL_MODE === 'mailpit') return new MailpitVerificationEmailDelivery(config.MAILPIT_ENDPOINT);
  if (config.AUTH_EMAIL_MODE === 'http') {
    return config.AUTH_EMAIL_ENDPOINT
      ? new HttpVerificationEmailDelivery(config.AUTH_EMAIL_ENDPOINT, config.AUTH_EMAIL_AUTHORIZATION, config.AUTH_EMAIL_FROM)
      : new ConsoleFallbackEmailDelivery();
  }
  if (config.AUTH_EMAIL_ENDPOINT) {
    return new HttpVerificationEmailDelivery(config.AUTH_EMAIL_ENDPOINT, config.AUTH_EMAIL_AUTHORIZATION, config.AUTH_EMAIL_FROM);
  }
  if (config.MAILPIT_ENDPOINT) return new MailpitVerificationEmailDelivery(config.MAILPIT_ENDPOINT);
  if (config.NODE_ENV === 'development') return new ConsoleFallbackEmailDelivery();
  return undefined;
};
