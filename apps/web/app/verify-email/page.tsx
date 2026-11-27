'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import { Badge, Button, Card, Input, Spinner } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { gateway } from '../../lib/gateway';
import styles from './verify-email.module.css';

function VerifyEmailInner() {
  const { tr } = useLocale();
  const { setSession } = useAuth();
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';
  const initialEmail = searchParams.get('email') ?? '';
  const [token, setToken] = useState(initialToken);
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified' | 'error'>(
    initialToken ? 'verifying' : 'idle',
  );
  const [message, setMessage] = useState('');

  const verifyLegacyToken = async (rawToken: string) => {
    const trimmed = rawToken.trim();
    if (!trimmed) return;
    setStatus('verifying');
    setMessage('');
    const result = await gateway.verifyEmail(trimmed);
    if (!result.ok) {
      setStatus('error');
      setMessage(result.message);
      return;
    }
    setStatus('verified');
    setMessage('Your email address is verified.');
  };

  useEffect(() => {
    if (initialToken) void verifyLegacyToken(initialToken);
  }, [initialToken]);

  const onSubmitOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('verifying');
    setMessage('');
    const result = await gateway.verifyEmailOtp({ email: email.trim().toLowerCase(), code: code.trim() });
    if (!result.ok) {
      setStatus('error');
      setMessage(result.message);
      return;
    }
    if (result.data.user) setSession(result.data.user, result.data.accessToken);
    setStatus('verified');
    setMessage('Your email address is verified.');
    window.location.assign('/');
  };

  const onSubmitToken = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void verifyLegacyToken(token);
  };

  return (
    <div className={styles.wrap} style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--bg)' }}>
      <Card variant="glass" padding={24} className={styles.card}>
        <h1>{tr('auth.verifyEmail')}</h1>
        <p className={styles.muted}>Enter your 6-digit verification code or legacy verification token.</p>

        {status === 'verifying' && (
          <div className={styles.status} role="status">
            <Spinner size="sm" />
            <span>Verifying…</span>
          </div>
        )}

        {status === 'verified' && (
          <div className={styles.status} role="status">
            <Badge variant="success">Verified</Badge>
            <span>{message}</span>
          </div>
        )}

        {status === 'error' && (
          <p className={styles.error} role="alert">{message}</p>
        )}

        {initialToken ? (
          <form onSubmit={onSubmitToken} className={styles.form}>
            <Input
              label="Verification token"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Paste verification token"
              required
            />
            <Button type="submit" loading={status === 'verifying'} disabled={!token.trim()}>
              {tr('auth.verifyEmail')}
            </Button>
          </form>
        ) : (
          <form onSubmit={onSubmitOtp} className={styles.form}>
            <Input
              label={tr('auth.email')}
              inputType="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Input
              label={tr('auth.otpCode')}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              pattern="\d{6}"
              maxLength={6}
              required
            />
            <Button type="submit" loading={status === 'verifying'} disabled={!email.trim() || code.length !== 6}>
              {tr('auth.verifyEmail')}
            </Button>
          </form>
        )}

        <div className={styles.links}>
          <Link href="/login">{tr('auth.signIn')}</Link>
          <Link href="/">Return to home</Link>
        </div>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<Card variant="flat" padding={24}><Spinner size="md" /></Card>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
