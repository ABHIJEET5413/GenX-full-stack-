'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { Button, Card, Input, type Theme, useTheme } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { gateway } from '../lib/gateway';
import { useAuth, useLocale } from './app-providers';
import { maxDob13String, validateDobAtLeast13 } from './auth-validation';
import styles from './auth-form.module.css';

const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CompleteAccountForm() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { locale, toggleLocale, tr } = useLocale();
  const { user, authStatus, setSession } = useAuth();

  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus === 'authenticated' && user?.accountType === 'NORMAL') {
      router.replace('/');
    }
  }, [authStatus, user, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const dobError = validateDobAtLeast13(dob);
    if (!trimmedName) return setError('Full name is required.');
    if (dobError) return setError(dobError);
    if (!EMAIL_REGEX.test(normalizedEmail)) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');

    setBusy(true);
    const res = await gateway.completeAccount({
      name: trimmedName,
      dob,
      email: normalizedEmail,
      password,
    });
    setBusy(false);

    if (!res.ok) {
      setError(formatApiError(new Error(res.code), res.message));
      return;
    }
    setSession(res.data.user, res.data.accessToken);
    window.location.assign('/');
  };

  return (
    <main className={styles.page}>
      <Card variant="glass" padding={28} className={styles.card}>
        <div className={styles.topbar}>
          <Link className={styles.brand} href="/"><span>G</span>enX<i>·</i></Link>
          <div className={styles.topControls}>
            <select
              aria-label="Theme selector"
              className={styles.miniControl}
              value={theme}
              onChange={(event) => setTheme(event.target.value as Theme)}
            >
              {THEME_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{tr(`themes.${opt}`)}</option>
              ))}
            </select>
            <button type="button" className={styles.miniControl} onClick={toggleLocale}>
              {locale === 'en' ? 'EN / हि' : 'हि / EN'}
            </button>
          </div>
        </div>

        <p className={styles.kicker}>UPGRADE GUEST</p>
        <h1>{tr('onboarding.upgradeTitle')}</h1>
        <p className={styles.description}>
          {user?.username ? `@${user.username} — ` : ''}{tr('onboarding.upgradeSubtitle')}
        </p>

        {authStatus === 'unauthenticated' ? (
          <div className={styles.form}>
            <p className={styles.error}>Your guest session has ended or you are not signed in.</p>
            <Link href="/register" style={{ textDecoration: 'none' }}>
              <Button fullWidth>{tr('auth.createAccount')}</Button>
            </Link>
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Link href="/" className={styles.backBtn} style={{ textDecoration: 'none' }}>
              ← Back
            </Link>
            <Input label={tr('auth.fullName')} value={name} onChange={(e) => setName(e.target.value)} required />
            <label className={styles.dateLabel}>
              <span>{tr('auth.dob')}</span>
              <input
                className={styles.dateInput}
                type="date"
                value={dob}
                max={maxDob13String()}
                onChange={(e) => setDob(e.target.value)}
                required
              />
            </label>
            <Input
              label={tr('auth.email')}
              inputType="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label={tr('auth.password')}
              inputType="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            {error && <p className={styles.error} role="alert">{error}</p>}
            <Button type="submit" disabled={busy} fullWidth>
              {busy ? 'Upgrading account…' : tr('guest.completeButton')}
            </Button>
          </form>
        )}
      </Card>
    </main>
  );
}