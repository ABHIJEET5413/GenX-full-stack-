'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Button, Card, Input } from '@genx/ui-kit';
import { gateway } from '../lib/gateway';
import { useAuth, useLocale } from './app-providers';
import { maxDob13String, normalizeUsername, validateDobAtLeast13, validateUsername } from './auth-validation';
import styles from './auth-form.module.css';

export function GoogleOnboardingForm() {
  const { tr } = useLocale();
  const { authStatus, user, setSession } = useAuth();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [dob, setDob] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
  }, [user, name]);

  if (authStatus === 'loading') {
    return (
      <main className={styles.page}>
        <Card variant="glass" padding={28} className={styles.card}><p>Loading…</p></Card>
      </main>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const userErr = validateUsername(username);
    if (userErr) { setStatus('error'); setMessage(userErr); return; }
    const dobErr = validateDobAtLeast13(dob);
    if (dobErr) { setStatus('error'); setMessage(dobErr); return; }
    setStatus('loading');
    setMessage('');
    const res = await gateway.googleOnboarding({
      username: normalizeUsername(username),
      dob,
      ...(name.trim() ? { name: name.trim() } : {}),
    });
    if (!res.ok) { setStatus('error'); setMessage(res.message); return; }
    if (res.data.user) setSession(res.data.user, res.data.accessToken);
    window.location.assign('/');
  };

  return (
    <main className={styles.page}>
      <Card variant="glass" padding={32} className={styles.card}>
        <p className={styles.kicker}>GOOGLE ACCOUNT READY</p>
        <h1>{tr('onboarding.title')}</h1>
        <p className={styles.description}>{tr('onboarding.subtitle')}</p>
        <form onSubmit={submit} className={styles.form}>
          <Input label={tr('auth.fullName')} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
          <Input
            label={tr('auth.username')}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            pattern="[A-Za-z0-9_]{3,20}"
            helperText="3-20 chars: letters, numbers, underscore."
            required
          />
          <label className={styles.dateLabel}>
            <span>{tr('auth.dob')}</span>
            <input className={styles.dateInput} type="date" value={dob} onChange={(e) => setDob(e.target.value)} max={maxDob13String()} required />
          </label>
          {status === 'error' && <p className={styles.error} role="alert">{message}</p>}
          <Button fullWidth loading={status === 'loading'} type="submit">{tr('onboarding.completeAction')}</Button>
        </form>
      </Card>
    </main>
  );
}
