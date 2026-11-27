'use client';

import { FormEvent, useState } from 'react';
import { Badge, Button, Card, Input, useToast } from '@genx/ui-kit';
import { gateway, type TotpEnrollResult } from '../lib/gateway';
import styles from './profile-settings.module.css';

export function SecurityCard() {
  const { addToast } = useToast();
  const [totpSetup, setTotpSetup] = useState<TotpEnrollResult | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [totpVerified, setTotpVerified] = useState(false);
  const [busy, setBusy] = useState<'totp-enroll' | 'totp-verify' | null>(null);
  const [message, setMessage] = useState('');

  const startTotp = async () => {
    setBusy('totp-enroll');
    setMessage('');
    const result = await gateway.totpEnroll();
    setBusy(null);
    if (!result.ok) {
      setMessage(result.message);
      addToast('error', result.message);
      return;
    }
    setTotpSetup(result.data);
    setTotpVerified(false);
    addToast('info', 'Authenticator secret generated. Scan or enter it in your app.');
  };

  const verifyTotp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy('totp-verify');
    setMessage('');
    const result = await gateway.totpVerify(totpCode.trim());
    setBusy(null);
    if (!result.ok) {
      setMessage(result.message);
      addToast('error', result.message);
      return;
    }
    setTotpVerified(true);
    setTotpCode('');
    setMessage('Two-factor authentication is active.');
    addToast('success', 'Authenticator verified.');
  };

  return (
    <Card variant="glass" padding={20} className={styles.card}>
      <div className={styles.cardHeader}>
        <h2>Account security</h2>
        {totpVerified && <Badge variant="success">2FA active</Badge>}
      </div>

      <div className={styles.securityBlock}>
        <h3>Authenticator app (TOTP)</h3>
        <Button type="button" variant="secondary" size="sm" loading={busy === 'totp-enroll'} onClick={() => void startTotp()}>
          {totpSetup ? 'Regenerate TOTP secret' : 'Set up TOTP'}
        </Button>

        {totpSetup && (
          <div className={styles.secretBox}>
            <p className={styles.muted}>Secret: <code>{totpSetup.secret}</code></p>
            <p className={styles.muted}>URI: <code>{totpSetup.otpauthUrl}</code></p>
            <form onSubmit={verifyTotp} className={styles.inlineForm}>
              <Input
                label="6-digit code"
                value={totpCode}
                onChange={(event) => setTotpCode(event.target.value)}
                pattern="\d{6}"
                maxLength={6}
                placeholder="123456"
                required
              />
              <Button type="submit" size="sm" loading={busy === 'totp-verify'}>
                Verify TOTP
              </Button>
            </form>
          </div>
        )}
      </div>

      {message && <p className={styles.notice} role="status">{message}</p>}
    </Card>
  );
}
