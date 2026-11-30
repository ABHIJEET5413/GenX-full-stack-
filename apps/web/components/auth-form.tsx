'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Button, Card, Input, type Theme, useTheme } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { gateway } from '../lib/gateway';
import { useAuth, useLocale } from './app-providers';
import {
  maxDob13String,
  normalizeUsername,
  validateDobAtLeast13,
  validateUsername,
} from './auth-validation';
import { GenXLogo } from './genx-logo';
import styles from './auth-form.module.css';

type RegisterStep = 'choose' | 'normal' | 'anonymous';
const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { theme, setTheme } = useTheme();
  const { locale, toggleLocale, tr } = useLocale();
  const { setSession } = useAuth();

  const [step, setStep] = useState<RegisterStep>('choose');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [needsTotp, setNeedsTotp] = useState(false);

  const [busy, setBusy] = useState(false);
  const [statusHint, setStatusHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetMessages = () => {
    setError(null);
    setStatusHint(null);
  };

  const handleWakingUp = (attempt: number) => {
    setStatusHint(
      attempt === 1
        ? 'Waking up GenX servers, please wait…'
        : 'Still starting GenX servers, retrying automatically…',
    );
  };

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    resetMessages();
    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier || !password) {
      setError('Please enter your username or email and password.');
      return;
    }
    setBusy(true);
    const res = await gateway.loginV2(trimmedIdentifier, password, totpCode.trim() || undefined, {
      onWakingUp: handleWakingUp,
    });
    setBusy(false);
    setStatusHint(null);
    if (!res.ok) {
      if (res.code === 'SECOND_FACTOR_REQUIRED') setNeedsTotp(true);
      setError(formatApiError(new Error(res.code), res.message));
      return;
    }
    setSession(res.data.user, res.data.accessToken);
    window.location.assign('/');
  };

  const handleNormalSignup = async (event: FormEvent) => {
    event.preventDefault();
    resetMessages();
    const normalizedUsername = normalizeUsername(username);
    const normalizedEmail = email.trim().toLowerCase();
    const usernameError = validateUsername(normalizedUsername);
    const dobError = validateDobAtLeast13(dob);
    if (!name.trim()) return setError('Full name is required.');
    if (usernameError) return setError(usernameError);
    if (dobError) return setError(dobError);
    if (!EMAIL_REGEX.test(normalizedEmail)) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setBusy(true);
    const res = await gateway.signup(
      {
        name: name.trim(),
        username: normalizedUsername,
        dob,
        email: normalizedEmail,
        password,
        confirmPassword,
      },
      { onWakingUp: handleWakingUp },
    );
    setBusy(false);
    setStatusHint(null);

    if (!res.ok) {
      setError(formatApiError(new Error(res.code), res.message));
      return;
    }
    setSession(res.data.user, res.data.accessToken);
    window.location.assign('/');
  };

  const handleAnonymousSignup = async (event: FormEvent) => {
    event.preventDefault();
    resetMessages();
    const normalizedUsername = normalizeUsername(username);
    const usernameError = validateUsername(normalizedUsername);
    if (usernameError) {
      setError(usernameError);
      return;
    }
    setBusy(true);
    const res = await gateway.anonymous(normalizedUsername, { onWakingUp: handleWakingUp });
    setBusy(false);
    setStatusHint(null);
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
          <Link className={styles.brand} href="/" aria-label="GenX home">
            <GenXLogo />
          </Link>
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

        <p className={styles.kicker}>{mode === 'login' ? 'WELCOME BACK' : 'JOIN GENX'}</p>
        <h1>{mode === 'login' ? tr('auth.signIn') : tr('auth.createAccount')}</h1>

        {mode === 'login' && (
          <>
            <p className={styles.description}>{tr('gate.subtitle')}</p>
            <form className={styles.form} onSubmit={handleLoginSubmit} noValidate>
              <Input
                label={tr('auth.identifier')}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                autoComplete="username"
              />
              <Input
                label={tr('auth.password')}
                inputType="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              {needsTotp && (
                <Input
                  label={tr('auth.totpPrompt')}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  maxLength={6}
                />
              )}
              {statusHint && <p className={styles.description} role="status" aria-live="polite" style={{ margin: 0 }}>{statusHint}</p>}
              {error && <p className={styles.error} role="alert">{error}</p>}
              <Button type="submit" disabled={busy} fullWidth>
                {busy ? (statusHint ? 'Waking up server…' : 'Signing in…') : tr('auth.signIn')}
              </Button>
            </form>
            <p className={styles.switch}>
              New to GenX? <Link href="/register">{tr('auth.createAccount')}</Link>
            </p>
          </>
        )}

        {mode === 'register' && step === 'choose' && (
          <>
            <p className={styles.description}>{tr('gate.subtitle')}</p>
            <div className={styles.optionGrid}>
              <button
                type="button"
                className={styles.optionBtn}
                onClick={() => { resetMessages(); setStep('normal'); }}
              >
                <strong>{tr('auth.normalOptionTitle')}</strong>
                <small>{tr('auth.normalOptionDesc')}</small>
              </button>
              <button
                type="button"
                className={styles.optionBtn}
                onClick={() => { resetMessages(); setStep('anonymous'); }}
              >
                <strong>{tr('auth.anonymousOptionTitle')}</strong>
                <small>{tr('auth.anonymousOptionDesc')}</small>
              </button>
            </div>
            <p className={styles.switch}>
              Already have an account? <Link href="/login">{tr('auth.signIn')}</Link>
            </p>
          </>
        )}

        {mode === 'register' && step === 'normal' && (
          <>
            <form className={styles.form} onSubmit={handleNormalSignup} noValidate style={{ marginTop: 14 }}>
              <button
                type="button"
                className={styles.backBtn}
                onClick={() => { resetMessages(); setStep('choose'); }}
              >
                ← Back to options
              </button>
              <Input label={tr('auth.fullName')} value={name} onChange={(e) => setName(e.target.value)} required />
              <Input
                label={tr('auth.username')}
                helperText="3–20 chars: letters, numbers, underscore."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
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
              <Input
                label={tr('auth.confirmPassword')}
                inputType="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              {statusHint && <p className={styles.description} role="status" aria-live="polite" style={{ margin: 0 }}>{statusHint}</p>}
              {error && <p className={styles.error} role="alert">{error}</p>}
              <Button type="submit" disabled={busy} fullWidth>
                {busy ? (statusHint ? 'Waking up server…' : 'Creating account…') : tr('auth.createAccount')}
              </Button>
            </form>
            <p className={styles.switch}>
              Already have an account? <Link href="/login">{tr('auth.signIn')}</Link>
            </p>
          </>
        )}

        {mode === 'register' && step === 'anonymous' && (
          <>
            <form className={styles.form} onSubmit={handleAnonymousSignup} noValidate style={{ marginTop: 14 }}>
              <button
                type="button"
                className={styles.backBtn}
                onClick={() => { resetMessages(); setStep('choose'); }}
              >
                ← Back to options
              </button>
              <p className={styles.description}>{tr('auth.anonymousOptionDesc')}</p>
              <Input
                label={tr('auth.username')}
                helperText="3–20 chars: letters, numbers, underscore."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              {statusHint && <p className={styles.description} role="status" aria-live="polite" style={{ margin: 0 }}>{statusHint}</p>}
              {error && <p className={styles.error} role="alert">{error}</p>}
              <Button type="submit" disabled={busy} fullWidth>
                {busy ? (statusHint ? 'Waking up server…' : 'Starting guest session…') : tr('auth.enterAsGuest')}
              </Button>
            </form>
            <p className={styles.switch}>
              Already have an account? <Link href="/login">{tr('auth.signIn')}</Link>
            </p>
          </>
        )}
      </Card>
    </main>
  );
}