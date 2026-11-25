'use client';

import { FormEvent, useState } from 'react';
import { Badge, Button, Card, Input, useToast } from '@genx/ui-kit';
import { gateway, type TotpEnrollResult } from '../lib/gateway';
import { createPasskeyCredential, isWebAuthnSupported } from '../lib/webauthn';
import styles from './profile-settings.module.css';

export function SecurityCard() {
  const { addToast } = useToast();
  const [totpSetup, setTotpSetup] = useState<TotpEnrollResult | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [totpVerified, setTotpVerified] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [passkeyResult, setPasskeyResult] = useState('');
  const [busy, setBusy] = useState<'totp-enroll' | 'totp-verify' | 'passkey' | null>(null);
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

  const registerPasskey = async () => {
    setBusy('passkey');
    setMessage('');
    setPasskeyResult('');
    const start = await gateway.passkeyRegisterStart();
    if (!start.ok) {
      setBusy(null);
      setMessage(start.message);
      addToast('warning', start.message);
      return;
    }
    if (!isWebAuthnSupported()) {
      setBusy(null);
      setMessage('WebAuthn is not supported in this browser.');
      return;
    }
    try {
      const payload = await createPasskeyCredential(start.data, deviceName);
      const finish = await gateway.passkeyRegisterFinish(payload);
      if (!finish.ok) {
        setMessage(finish.message);
        addToast('error', finish.message);
        return;
      }
      setPasskeyResult(`Registered ${finish.data.deviceName || finish.data.credentialId.slice(0, 12)}`);
      setDeviceName('');
      addToast('success', 'Passkey registered.');
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Passkey registration failed.';
      setMessage(detail);
      addToast('error', detail);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card variant="glass" padding={20} className={styles.card}>
      <div className={styles.cardHeader}>
        <h2>Security &amp; passkeys</h2>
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

      <div className={styles.securityBlock}>
        <h3>Passkeys (WebAuthn)</h3>
        <div className={styles.inlineForm}>
          <Input
            label="Device label (optional)"
            value={deviceName}
            onChange={(event) => setDeviceName(event.target.value)}
            maxLength={120}
            placeholder="MacBook Touch ID"
          />
          <Button type="button" size="sm" loading={busy === 'passkey'} onClick={() => void registerPasskey()}>
            Register passkey
          </Button>
        </div>
        {passkeyResult && <p className={styles.notice} role="status">{passkeyResult}</p>}
      </div>

      {message && <p className={styles.notice} role="status">{message}</p>}
    </Card>
  );
}
