'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner } from '@genx/ui-kit';
import { AppShell } from '../../../components/app-shell';
import { gateway, type OAuthProvider } from '../../../lib/gateway';
import styles from './oauth-callback.module.css';

function OAuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'exchanging' | 'success' | 'error'>('exchanging');
  const [message, setMessage] = useState('Completing OAuth sign-in…');

  const rawProvider = searchParams.get('provider');
  const provider: OAuthProvider = rawProvider === 'github' ? 'github' : 'google';
  const code = searchParams.get('code') ?? '';
  const state = searchParams.get('state') ?? '';
  const oauthError = searchParams.get('error');

  const exchange = async () => {
    if (oauthError) {
      setStatus('error');
      setMessage(`OAuth provider returned an error: ${oauthError}`);
      return;
    }
    if (!code || !state) {
      setStatus('error');
      setMessage('Missing authorization code or state parameter.');
      return;
    }
    setStatus('exchanging');
    setMessage('Exchanging authorization code…');
    const result = await gateway.oauthCallback(provider, code, state);
    if (!result.ok) {
      setStatus('error');
      setMessage(result.message);
      return;
    }
    sessionStorage.setItem('genx.accessToken', result.data.accessToken);
    setStatus('success');
    setMessage(`Signed in as ${result.data.user.email}. Redirecting…`);
    router.replace('/');
  };

  useEffect(() => {
    void exchange();
  }, [provider, code, state, oauthError]);

  return (
    <div className={styles.wrap}>
      <Card variant="glass" padding={24} className={styles.card}>
        <h1>OAuth sign-in</h1>
        {status === 'exchanging' && (
          <div className={styles.status} role="status">
            <Spinner size="sm" />
            <span>{message}</span>
          </div>
        )}
        {status === 'success' && (
          <div className={styles.status} role="status">
            <Badge variant="success">Signed in</Badge>
            <span>{message}</span>
          </div>
        )}
        {status === 'error' && (
          <>
            <p className={styles.error} role="alert">{message}</p>
            <div className={styles.links}>
              {code && state && (
                <Button type="button" size="sm" onClick={() => void exchange()}>Retry</Button>
              )}
              <Link href="/login">Back to sign in</Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <AppShell>
      <Suspense fallback={<Card variant="flat" padding={24}><Spinner size="md" /></Card>}>
        <OAuthCallbackInner />
      </Suspense>
    </AppShell>
  );
}
