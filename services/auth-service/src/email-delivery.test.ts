import { describe, expect, it } from 'vitest';
import { readConfig } from './config.js';
import {
  ConsoleFallbackEmailDelivery,
  HttpVerificationEmailDelivery,
  MailpitVerificationEmailDelivery,
  createVerificationEmailDelivery,
  type StructuredEmailLog
} from './email-delivery.js';

describe('verification email delivery', () => {
  it('sends only the recipient and verification URL to a configured endpoint', async () => {
    const original = globalThis.fetch;
    let body = '';
    globalThis.fetch = async (_input, init) => {
      body = String(init?.body);
      return new Response(null, { status: 202 });
    };
    try {
      await new HttpVerificationEmailDelivery('https://email.example/send', 'Bearer key').send({
        to: 'person@example.com',
        verificationUrl: 'https://genx.example/verify?token=signed'
      });
      expect(JSON.parse(body)).toEqual({
        type: 'verify-email',
        to: 'person@example.com',
        verificationUrl: 'https://genx.example/verify?token=signed'
      });
    } finally {
      globalThis.fetch = original;
    }
  });

  it('formats Resend email payloads when targeting api.resend.com', async () => {
    const original = globalThis.fetch;
    let payload: Record<string, unknown> = {};
    globalThis.fetch = async (_input, init) => {
      payload = JSON.parse(String(init?.body)) as Record<string, unknown>;
      return new Response(JSON.stringify({ id: 'email-1' }), { status: 200 });
    };
    try {
      await new HttpVerificationEmailDelivery('https://api.resend.com/emails', 'Bearer re_test').send({
        to: 'person@example.com',
        verificationUrl: 'https://genx.example/verify?token=signed'
      });
      expect(payload).toMatchObject({
        from: 'GenX <onboarding@resend.dev>',
        to: ['person@example.com'],
        subject: 'Verify your GenX email'
      });
      expect(String(payload.html)).toContain('https://genx.example/verify?token=signed');
    } finally {
      globalThis.fetch = original;
    }
  });

  it('posts to Mailpit HTTP API when MAILPIT_ENDPOINT is configured', async () => {
    const original = globalThis.fetch;
    let targetUrl = '';
    let payload: Record<string, unknown> = {};
    globalThis.fetch = async (input, init) => {
      targetUrl = String(input);
      payload = JSON.parse(String(init?.body)) as Record<string, unknown>;
      return new Response(JSON.stringify({ ID: 'msg-1' }), { status: 200 });
    };
    try {
      await new MailpitVerificationEmailDelivery('http://localhost:8025').send({
        to: 'person@example.com',
        verificationUrl: 'https://genx.example/verify?token=abc'
      });
      expect(targetUrl).toBe('http://localhost:8025/api/v1/send');
      expect(payload).toMatchObject({
        To: [{ Email: 'person@example.com' }],
        Subject: 'Verify your GenX email'
      });
    } finally {
      globalThis.fetch = original;
    }
  });

  it('logs structured events in dev Mailpit fallback and ConsoleFallbackEmailDelivery', async () => {
    const entries: StructuredEmailLog[] = [];
    const mailpitDev = new MailpitVerificationEmailDelivery(undefined, 'no-reply@genx.local', (entry) => entries.push(entry));
    const consoleFallback = new ConsoleFallbackEmailDelivery((entry) => entries.push(entry));
    await mailpitDev.send({ to: 'a@example.com', verificationUrl: 'http://localhost:3000/verify?token=1' });
    await consoleFallback.send({ to: 'b@example.com', verificationUrl: 'http://localhost:3000/verify?token=2' });
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({ mode: 'mailpit', to: 'a@example.com' });
    expect(entries[1]).toMatchObject({ mode: 'console', to: 'b@example.com' });
  });

  it('selects email delivery mode from auth config flags', () => {
    expect(createVerificationEmailDelivery(readConfig({ NODE_ENV: 'production', AUTH_EMAIL_MODE: 'disabled' }))).toBeUndefined();
    expect(createVerificationEmailDelivery(readConfig({ AUTH_EMAIL_MODE: 'mailpit', MAILPIT_ENDPOINT: 'http://localhost:8025' }))).toBeInstanceOf(MailpitVerificationEmailDelivery);
    expect(createVerificationEmailDelivery(readConfig({ AUTH_EMAIL_MODE: 'http', AUTH_EMAIL_ENDPOINT: 'https://email.example/send' }))).toBeInstanceOf(HttpVerificationEmailDelivery);
    expect(createVerificationEmailDelivery(readConfig({ NODE_ENV: 'development' }))).toBeInstanceOf(ConsoleFallbackEmailDelivery);
  });
});
