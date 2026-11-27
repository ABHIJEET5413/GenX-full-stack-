'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { Button, Card, Input, useTheme, useToast, type Theme } from '@genx/ui-kit';
import { gateway } from '../lib/gateway';
import { getPasskeyAssertion } from '../lib/webauthn';
import { useAuth, useLocale } from './app-providers';
import { maxDob13String, normalizeUsername, validateDobAtLeast13, validateUsername } from './auth-validation';
import { GoogleSignInButton } from './google-signin-button';
import { TurnstileWidget } from './turnstile-widget';
import styles from './auth-form.module.css';

type Mode = 'login' | 'register';
type RegisterStep = 'choose' | 'normal' | 'anonymous' | 'otp';
const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];

export function AuthForm({ mode }: { mode: Mode }) {
  const { tr, locale, toggleLocale } = useLocale();
  const { theme, setTheme } = useTheme();
  const { setSession } = useAuth();
  const { addToast } = useToast();

  const register = mode === 'register';
  const [step, setStep] = useState<RegisterStep>('choose');

  // Shared & Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [needsTotp, setNeedsTotp] = useState(false);

  // Normal signup fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>();

  // OTP verification fields
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleGoogleCredential = async (idToken: string) => {
    setStatus('loading');
    setMessage('');
    const result = await gateway.googleAuth({ idToken });
    if (!result.ok) {
      setStatus('error');
      setMessage(result.message);
      return;
    }
    setSession(result.data.user, result.data.accessToken);
    window.location.assign(result.data.needsOnboarding ? '/onboarding' : '/');
  };

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    const res = await gateway.loginV2(identifier.trim(), password, totpCode.trim() || undefined);
    if (!res.ok) {
      if (res.code === 'SECOND_FACTOR_REQUIRED') setNeedsTotp(true);
      if (res.code === 'EMAIL_NOT_VERIFIED') {
        const guessedEmail = identifier.includes('@') ? identifier.trim().toLowerCase() : '';
        if (guessedEmail) {
          setPendingEmail(guessedEmail);
          setStep('otp');
        }
      }
      setStatus('error');
      setMessage(res.message);
      return;
    }
    if (res.data.user) {
      setSession(res.data.user, res.data.accessToken);
      window.location.assign(res.data.user.needsOnboarding ? '/onboarding' : '/');
      return;
    }
    sessionStorage.setItem('genx.accessToken', res.data.accessToken);
    window.location.assign('/');
  };

  const submitNormalSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const userErr = validateUsername(username);
    if (userErr) { setStatus('error'); setMessage(userErr); return; }
    const dobErr = validateDobAtLeast13(dob);
    if (dobErr) { setStatus('error'); setMessage(dobErr); return; }
    if (password.length < 8) { setStatus('error'); setMessage('Password must be at least 8 characters.'); return; }
    if (password !== confirmPassword) { setStatus('error'); setMessage('Passwords do not match.'); return; }

    setStatus('loading');
    setMessage('');
    const res = await gateway.signup({
      name: name.trim(),
      username: normalizeUsername(username),
      dob,
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
      ...(turnstileToken ? { turnstileToken } : {}),
    });
    if (!res.ok) {
      setStatus('error');
      setMessage(res.message);
      return;
    }
    setPendingEmail(res.data.user.email ?? email.trim().toLowerCase());
    setResendCooldown(60);
    setStatus('idle');
    setMessage('');
    setStep('otp');
  };

  const submitOtpVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    const res = await gateway.verifyEmailOtp({ email: pendingEmail, code: otpCode.trim() });
    if (!res.ok) {
      setStatus('error');
      setMessage(res.message);
      return;
    }
    if (res.data.user) {
      setSession(res.data.user, res.data.accessToken);
    } else {
      sessionStorage.setItem('genx.accessToken', res.data.accessToken);
    }
    window.location.assign('/');
  };

  const resendOtp = async () => {
    if (!pendingEmail || resendCooldown > 0) return;
    setStatus('loading');
    const res = await gateway.resendOtp(pendingEmail);
    if (!res.ok) {
      setStatus('error');
      setMessage(res.message);
      return;
    }
    setResendCooldown(60);
    setStatus('success');
    setMessage('A new 6-digit verification code has been sent.');
  };

  const submitAnonymous = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const userErr = validateUsername(username);
    if (userErr) { setStatus('error'); setMessage(userErr); return; }
    setStatus('loading');
    setMessage('');
    const res = await gateway.anonymous(normalizeUsername(username), turnstileToken);
    if (!res.ok) {
      setStatus('error');
      setMessage(res.message);
      return;
    }
    if (res.data.user) {
      setSession(res.data.user, res.data.accessToken);
    } else {
      sessionStorage.setItem('genx.accessToken', res.data.accessToken);
    }
    window.location.assign('/');
  };

  const passkeySignIn = async () => {
    setStatus('loading');
    setMessage('');
    const lookupEmail = identifier.includes('@') ? identifier.trim().toLowerCase() : undefined;
    const start = await gateway.passkeyLoginStart(lookupEmail);
    if (!start.ok) {
      setStatus('error');
      setMessage(start.message);
      addToast('warning', start.message);
      return;
    }
    try {
      const assertion = await getPasskeyAssertion(start.data);
      const finish = await gateway.passkeyLoginFinish(assertion);
      if (!finish.ok) { setStatus('error'); setMessage(finish.message); return; }
      sessionStorage.setItem('genx.accessToken', finish.data.accessToken);
      window.location.assign('/');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Passkey sign-in failed.');
    }
  };

  return (
    <main className={styles.page}>
      <Card variant="glass" padding={32} className={styles.card} aria-labelledby="auth-heading">
        <div className={styles.topbar}>
          <Link className={styles.brand} href="/" aria-label="GenX home">
            <span>G</span>enX<i>·</i>
          </Link>
          <div className={styles.topControls}>
            <select
              aria-label="Theme selector"
              className={styles.miniControl}
              value={theme}
              onChange={(event) => setTheme(event.target.value as Theme)}
            >
              {THEME_OPTIONS.map((option) => (
                <option key={option} value={option}>{tr(`themes.${option}`)}</option>
              ))}
            </select>
            <button type="button" className={styles.miniControl} onClick={toggleLocale}>
              {locale === 'en' ? 'EN / हि' : 'हि / EN'}
            </button>
          </div>
        </div>

        <p className={styles.kicker}>{register ? 'JOIN GENX' : 'WELCOME BACK'}</p>
        <h1 id="auth-heading">
          {step === 'otp'
            ? tr('auth.verifyOtpTitle')
            : register
              ? <>{tr('auth.createAccount')}</>
              : <>{tr('auth.signIn')}</>}
        </h1>

        {register && step === 'choose' && (
          <div className={styles.optionGrid}>
            <button type="button" className={styles.optionBtn} onClick={() => { setStatus('idle'); setMessage(''); setStep('normal'); }}>
              <strong>{tr('auth.normalOptionTitle')}</strong>
              <small>{tr('auth.normalOptionDesc')}</small>
            </button>
            <button type="button" className={styles.optionBtn} onClick={() => { setStatus('idle'); setMessage(''); setStep('anonymous'); }}>
              <strong>{tr('auth.anonymousOptionTitle')}</strong>
              <small>{tr('auth.anonymousOptionDesc')}</small>
            </button>
            <div className={styles.divider}>or</div>
            <GoogleSignInButton label={tr('auth.continueWithGoogle')} onCredential={handleGoogleCredential} />
          </div>
        )}

        {register && step === 'normal' && (
          <form onSubmit={submitNormalSignup} className={styles.form} aria-busy={status === 'loading'}>
            <button type="button" className={styles.backBtn} onClick={() => { setStatus('idle'); setMessage(''); setStep('choose'); }}>
              ← Back to options
            </button>
            <Input label={tr('auth.fullName')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
            <Input
              label={tr('auth.username')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              pattern="[A-Za-z0-9_]{3,20}"
              helperText="3-20 chars: letters, numbers, underscore."
              required
            />
            <label className={styles.dateLabel}>
              <span>{tr('auth.dob')}</span>
              <input className={styles.dateInput} type="date" value={dob} onChange={(e) => setDob(e.target.value)} max={maxDob13String()} required />
            </label>
            <Input label={tr('auth.email')} inputType="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            <Input label={tr('auth.password')} inputType="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} helperText="At least 8 characters." required />
            <Input label={tr('auth.confirmPassword')} inputType="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" minLength={8} required />
            <TurnstileWidget onToken={setTurnstileToken} />
            {status !== 'idle' && (
              <p className={status === 'error' ? styles.error : styles.notice} role={status === 'error' ? 'alert' : 'status'}>
                {status === 'loading' ? 'Creating account…' : message}
              </p>
            )}
            <Button fullWidth loading={status === 'loading'} type="submit">{tr('auth.createAccount')}</Button>
          </form>
        )}

        {register && step === 'anonymous' && (
          <form onSubmit={submitAnonymous} className={styles.form} aria-busy={status === 'loading'}>
            <button type="button" className={styles.backBtn} onClick={() => { setStatus('idle'); setMessage(''); setStep('choose'); }}>
              ← Back to options
            </button>
            <p className={styles.description}>{tr('auth.anonymousOptionDesc')}</p>
            <Input
              label={tr('auth.username')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              pattern="[A-Za-z0-9_]{3,20}"
              helperText="3-20 chars: letters, numbers, underscore."
              required
            />
            <TurnstileWidget onToken={setTurnstileToken} />
            {status !== 'idle' && (
              <p className={status === 'error' ? styles.error : styles.notice} role={status === 'error' ? 'alert' : 'status'}>
                {status === 'loading' ? 'Starting guest session…' : message}
              </p>
            )}
            <Button fullWidth loading={status === 'loading'} type="submit">{tr('auth.enterAsGuest')}</Button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={submitOtpVerify} className={styles.form} aria-busy={status === 'loading'}>
            <p className={styles.description}>{tr('auth.verifyOtpSubtitle', { email: pendingEmail })}</p>
            <Input
              label={tr('auth.otpCode')}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              pattern="\d{6}"
              maxLength={6}
              placeholder="123456"
              required
            />
            {status !== 'idle' && (
              <p className={status === 'error' ? styles.error : styles.notice} role={status === 'error' ? 'alert' : 'status'}>
                {status === 'loading' ? 'Verifying code…' : message}
              </p>
            )}
            <Button fullWidth loading={status === 'loading'} type="submit" disabled={otpCode.length !== 6}>
              {tr('auth.verifyEmail')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              fullWidth
              disabled={resendCooldown > 0 || status === 'loading'}
              onClick={() => void resendOtp()}
            >
              {resendCooldown > 0 ? tr('auth.resendIn', { seconds: resendCooldown }) : tr('auth.resendOtp')}
            </Button>
          </form>
        )}

        {!register && step !== 'otp' && (
          <>
            <form onSubmit={submitLogin} className={styles.form} aria-busy={status === 'loading'}>
              <Input
                label={tr('auth.identifier')}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
              />
              <Input
                label={tr('auth.password')}
                inputType="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              {needsTotp && (
                <Input
                  label={tr('auth.totpPrompt')}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  pattern="\d{6}"
                  maxLength={6}
                  placeholder="123456"
                  required
                />
              )}
              {status !== 'idle' && (
                <p className={status === 'error' ? styles.error : styles.notice} role={status === 'error' ? 'alert' : 'status'}>
                  {status === 'loading' ? 'Signing in…' : message}
                </p>
              )}
              <Button fullWidth loading={status === 'loading'} type="submit">{tr('auth.signIn')}</Button>
            </form>

            <div className={styles.altAuth}>
              <div className={styles.divider}>or</div>
              <GoogleSignInButton label={tr('auth.continueWithGoogle')} onCredential={handleGoogleCredential} />
              <Button type="button" variant="secondary" fullWidth onClick={() => void passkeySignIn()}>
                {tr('auth.passkeySignIn')}
              </Button>
              <a className={styles.oauthLink} href={gateway.oauthStartUrl('github')}>GitHub</a>
            </div>
          </>
        )}

        <p className={styles.switch}>
          {register ? 'Already have an account?' : 'New to GenX?'}{' '}
          <Link href={register ? '/login' : '/register'}>
            {register ? tr('auth.signIn') : tr('auth.createAccount')}
          </Link>
        </p>
      </Card>
    </main>
  );
}
