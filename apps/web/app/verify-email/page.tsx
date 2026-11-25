'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import { Badge, Button, Card, Input, Spinner } from '@genx/ui-kit';
import { useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { gateway } from '../../lib/gateway';
import styles from './verify-email.module.css';

function VerifyEmailInner() {
  const { tr } = useLocale();
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';
  const [token, setToken] = useState(initialToken);
  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified' | 'error'>(
    initialToken ? 'verifying' : 'idle',
  );
  const [message, setMessage] = useState('');

  const verify = async (rawToken: string) => {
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
    if (initialToken) void verify(initialToken);
  }, [initialToken]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void verify(token);
  };

  return (
    <div className={styles.wrap}>
      <Card variant="glass" padding={24} className={styles.card}>
        <h1>{tr('auth.verifyEmail')}</h1>
        <p className={styles.muted}>Confirm your email verification token to activate account recovery and notifications.</p>

        {status === 'verifying' && (
          <div className={styles.status} role="status">
            <Spinner size="sm" />
            <span>Verifying token…</span>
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

        <form onSubmit={onSubmit} className={styles.form}>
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

        <div className={styles.links}>
          <Link href="/login">{tr('auth.signIn')}</Link>
          <Link href="/">Return to feed</Link>
        </div>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AppShell>
      <Suspense fallback={<Card variant="flat" padding={24}><Spinner size="md" /></Card>}>
        <VerifyEmailInner />
      </Suspense>
    </AppShell>
  );
}
