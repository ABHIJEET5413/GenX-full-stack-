'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Button, Card, Input, useToast } from '@genx/ui-kit';
import { gateway } from '../lib/gateway';
import { getPasskeyAssertion } from '../lib/webauthn';
import { useLocale } from './app-providers';
import styles from './auth-form.module.css';

type Mode = 'login' | 'register';

export function AuthForm({ mode }: { mode: Mode }) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [needsTotp, setNeedsTotp] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const register = mode === 'register';

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    if (register) {
      const result = await gateway.register(email, password, username, dateOfBirth);
      if (!result.ok) {
        setStatus('error');
        setMessage(result.message);
        return;
      }
      setStatus('success');
      setMessage('Account created. Check your email or open Verify Email when delivery is enabled.');
      return;
    }
    const result = await gateway.login(email, password, totpCode.trim() || undefined);
    if (!result.ok) {
      if (result.code === 'SECOND_FACTOR_REQUIRED') setNeedsTotp(true);
      setStatus('error');
      setMessage(result.message);
      return;
    }
    sessionStorage.setItem('genx.accessToken', result.data.accessToken);
    window.location.assign('/');
  };

  const passkeySignIn = async (): Promise<void> => {
    setStatus('loading');
    setMessage('');
    const start = await gateway.passkeyLoginStart(email.trim() || undefined);
    if (!start.ok) {
      setStatus('error');
      setMessage(start.message);
      addToast('warning', start.message);
      return;
    }
    try {
      const assertion = await getPasskeyAssertion(start.data);
      const finish = await gateway.passkeyLoginFinish(assertion);
      if (!finish.ok) {
        setStatus('error');
        setMessage(finish.message);
        return;
      }
      sessionStorage.setItem('genx.accessToken', finish.data.accessToken);
      window.location.assign('/');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Passkey sign-in failed.');
    }
  };

  return (
    <main className={styles.page}>
      <Card variant="glass" padding={36} className={styles.card} aria-labelledby="auth-heading">
        <Link className={styles.brand} href="/" aria-label="GenX home">
          <span>G</span>enX<i>·</i>
        </Link>
        <p className={styles.kicker}>{register ? 'JOIN THE CONVERSATION' : 'WELCOME BACK'}</p>
        <h1 id="auth-heading">
          {register ? <>Find your <em>people.</em></> : <>Good to see <em>you.</em></>}
        </h1>
        <p className={styles.description}>
          {register
            ? 'Create a GenX account with a secure password.'
            : 'Sign in to continue where your people are.'}
        </p>

        <form onSubmit={submit} aria-busy={status === 'loading'} className={styles.form}>
          {register && (
            <>
              <Input
                label={tr('auth.username')}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                pattern="[a-z0-9._]{3,30}"
                required
              />
              <label className={styles.dateLabel}>
                <span>{tr('auth.dob')}</span>
                <input
                  className={styles.dateInput}
                  value={dateOfBirth}
                  onChange={(event) => setDateOfBirth(event.target.value)}
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  required
                />
              </label>
            </>
          )}

          <Input
            label={tr('auth.email')}
            inputType="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
          <Input
            label={tr('auth.password')}
            inputType="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={register ? 'new-password' : 'current-password'}
            minLength={12}
            {...(register ? { helperText: 'Use at least 12 characters.' } : {})}
            required
          />

          {!register && needsTotp && (
            <Input
              label={tr('auth.totpPrompt')}
              value={totpCode}
              onChange={(event) => setTotpCode(event.target.value)}
              pattern="\d{6}"
              maxLength={6}
              placeholder="123456"
              required
            />
          )}

          {status !== 'idle' && (
            <p className={status === 'error' ? styles.error : styles.notice} role={status === 'error' ? 'alert' : 'status'}>
              {status === 'loading' ? 'Connecting securely…' : message}
            </p>
          )}

          <Button fullWidth loading={status === 'loading'} type="submit">
            {register ? tr('auth.signUp') : tr('auth.signIn')}
          </Button>
        </form>

        {!register && (
          <div className={styles.altAuth}>
            <Button type="button" variant="secondary" fullWidth onClick={() => void passkeySignIn()}>
              {tr('auth.passkeySignIn')}
            </Button>
            <div className={styles.oauthRow}>
              <a className={styles.oauthLink} href={gateway.oauthStartUrl('google')}>Google</a>
              <a className={styles.oauthLink} href={gateway.oauthStartUrl('github')}>GitHub</a>
            </div>
          </div>
        )}

        <p className={styles.switch}>
          {register ? 'Already have an account?' : 'New to GenX?'}{' '}
          <Link href={register ? '/login' : '/register'}>
            {register ? tr('auth.signIn') : tr('auth.signUp')}
          </Link>
        </p>
      </Card>
    </main>
  );
}
