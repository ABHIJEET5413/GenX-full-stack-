'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Input } from '@genx/ui-kit';
import { gateway } from '../lib/gateway';
import { useAuth, useLocale } from './app-providers';
import { maxDob13String, validateDobAtLeast13 } from './auth-validation';
import { GoogleSignInButton } from './google-signin-button';
import styles from './auth-form.module.css';

export function CompleteAccountForm() {
  const { tr } = useLocale();
  const { authStatus, user, setSession } = useAuth();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [googleDob, setGoogleDob] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  if (authStatus === 'loading') {
    return (
      <main className={styles.page}>
        <Card variant="glass" padding={28} className={styles.card}><p>Loading account…</p></Card>
      </main>
    );
  }

  if (!user) {
    return (
      <main className={styles.page}>
        <Card variant="glass" padding={28} className={styles.card}>
          <h1>Sign in required</h1>
          <Link href="/login"><Button fullWidth>{tr('auth.signIn')}</Button></Link>
        </Card>
      </main>
    );
  }

  if (user.accountType === 'NORMAL') {
    return (
      <main className={styles.page}>
        <Card variant="glass" padding={28} className={styles.card}>
          <h1>Account already verified</h1>
          <p className={styles.description}>Your @{user.username} account already has full GenX access.</p>
          <Link href="/"><Button fullWidth>Return to feed</Button></Link>
        </Card>
      </main>
    );
  }

  const sendOtp = async (event: FormEvent) => {
    event.preventDefault();
    const dobErr = validateDobAtLeast13(dob);
    if (dobErr) { setStatus('error'); setMessage(dobErr); return; }
    if (password.length < 8) { setStatus('error'); setMessage('Password must be at least 8 characters.'); return; }
    if (password !== confirmPassword) { setStatus('error'); setMessage('Passwords do not match.'); return; }

    setStatus('loading');
    setMessage('');
    const res = await gateway.completeAccount({
      name: name.trim(),
      dob,
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
    });
    if (!res.ok) { setStatus('error'); setMessage(res.message); return; }
    if ('requiresOtp' in res.data) {
      setOtpStep(true);
      setCooldown(60);
      setStatus('idle');
      return;
    }
    setSession(res.data.user, res.data.accessToken);
    window.location.assign('/');
  };

  const confirmOtpUpgrade = async (event: FormEvent) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    const res = await gateway.completeAccount({
      name: name.trim(),
      dob,
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
      otpCode: otpCode.trim(),
    });
    if (!res.ok) { setStatus('error'); setMessage(res.message); return; }
    if ('accessToken' in res.data) {
      setSession(res.data.user, res.data.accessToken);
      window.location.assign('/');
    }
  };

  const resendOtp = async () => {
    if (cooldown > 0) return;
    setStatus('loading');
    const res = await gateway.resendOtp(email.trim().toLowerCase());
    if (!res.ok) { setStatus('error'); setMessage(res.message); return; }
    setCooldown(60);
    setStatus('success');
    setMessage('Sent a new 6-digit verification code.');
  };

  const handleLinkGoogle = async (idToken: string) => {
    const dobErr = validateDobAtLeast13(googleDob || dob);
    if (dobErr) { setStatus('error'); setMessage(tr('onboarding.linkGoogleDobPrompt')); return; }
    setStatus('loading');
    setMessage('');
    const res = await gateway.googleAuth({
      idToken,
      dob: googleDob || dob,
      ...(googleName.trim() || name.trim() ? { name: (googleName || name).trim() } : {}),
    });
    if (!res.ok) { setStatus('error'); setMessage(res.message); return; }
    setSession(res.data.user, res.data.accessToken);
    window.location.assign('/');
  };

  return (
    <main className={styles.page}>
      <Card variant="glass" padding={32} className={styles.card}>
        <Badge variant="accent">@{user.username} preserved</Badge>
        <h1 style={{ marginTop: 12 }}>{tr('onboarding.upgradeTitle')}</h1>
        <p className={styles.description}>{tr('onboarding.upgradeSubtitle')}</p>

        {!otpStep ? (
          <>
            <form onSubmit={sendOtp} className={styles.form}>
              <Input label={tr('auth.fullName')} value={name} onChange={(e) => setName(e.target.value)} required />
              <label className={styles.dateLabel}>
                <span>{tr('auth.dob')}</span>
                <input className={styles.dateInput} type="date" value={dob} onChange={(e) => setDob(e.target.value)} max={maxDob13String()} required />
              </label>
              <Input label={tr('auth.email')} inputType="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input label={tr('auth.password')} inputType="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
              <Input label={tr('auth.confirmPassword')} inputType="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={8} required />
              {status !== 'idle' && (
                <p className={status === 'error' ? styles.error : styles.notice} role={status === 'error' ? 'alert' : 'status'}>
                  {status === 'loading' ? 'Sending verification code…' : message}
                </p>
              )}
              <Button fullWidth loading={status === 'loading'} type="submit">Send verification OTP</Button>
            </form>

            <div className={styles.divider}>or link Google</div>
            <div className={styles.form}>
              <Input label={`${tr('auth.fullName')} (optional)`} value={googleName} onChange={(e) => setGoogleName(e.target.value)} />
              <label className={styles.dateLabel}>
                <span>{tr('auth.dob')} (required for Google link)</span>
                <input className={styles.dateInput} type="date" value={googleDob} onChange={(e) => setGoogleDob(e.target.value)} max={maxDob13String()} />
              </label>
              <GoogleSignInButton
                label={tr('auth.linkGoogle')}
                disabled={!googleDob && !dob}
                onCredential={handleLinkGoogle}
              />
            </div>
          </>
        ) : (
          <form onSubmit={confirmOtpUpgrade} className={styles.form}>
            <p className={styles.description}>{tr('auth.verifyOtpSubtitle', { email })}</p>
            <Input
              label={tr('auth.otpCode')}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              pattern="\d{6}"
              maxLength={6}
              required
            />
            {status !== 'idle' && (
              <p className={status === 'error' ? styles.error : styles.notice} role={status === 'error' ? 'alert' : 'status'}>
                {status === 'loading' ? 'Upgrading account…' : message}
              </p>
            )}
            <Button fullWidth loading={status === 'loading'} type="submit" disabled={otpCode.length !== 6}>
              Verify &amp; keep account
            </Button>
            <Button type="button" variant="secondary" fullWidth disabled={cooldown > 0} onClick={() => void resendOtp()}>
              {cooldown > 0 ? tr('auth.resendIn', { seconds: cooldown }) : tr('auth.resendOtp')}
            </Button>
          </form>
        )}

        <p className={styles.switch}><Link href="/">← Back to public feed</Link></p>
      </Card>
    </main>
  );
}
