'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { gateway, type AuthSessionRecord } from '../lib/gateway';
import { useAuth, useLocale } from './app-providers';
import styles from '../app/play/play.module.css';

const summarizeDevice = (ua?: string | null): string => {
  if (!ua) return 'Browser session';
  const browser = ua.includes('Edg/')
    ? 'Edge'
    : ua.includes('Chrome/')
      ? 'Chrome'
      : ua.includes('Firefox/')
        ? 'Firefox'
        : ua.includes('Safari/')
          ? 'Safari'
          : 'Browser';
  const os = ua.includes('Windows')
    ? 'Windows'
    : ua.includes('Mac OS')
      ? 'macOS'
      : ua.includes('Android')
        ? 'Android'
        : ua.includes('iPhone') || ua.includes('iPad')
          ? 'iOS'
          : ua.includes('Linux')
            ? 'Linux'
            : 'Device';
  return `${browser} · ${os}`;
};

const formatDateTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

export function PrivacySessionsCard() {
  const { tr } = useLocale();
  const { signOut } = useAuth();
  const { addToast } = useToast();
  const [sessions, setSessions] = useState<AuthSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revokingAll, setRevokingAll] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    const res = await gateway.sessions();
    if (res.ok) {
      setSessions(res.data.items.filter((s) => !s.revokedAt));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const handleRevokeOne = async (session: AuthSessionRecord) => {
    setBusyId(session.id);
    const res = await gateway.revokeSession(session.id);
    setBusyId(null);
    if (!res.ok) {
      addToast('error', res.message);
      return;
    }
    addToast('success', tr('sessions.signedOutDevice'));
    if (session.isCurrent) {
      await signOut();
      return;
    }
    setSessions((prev) => prev.filter((item) => item.id !== session.id));
  };

  const handleRevokeAll = async () => {
    setRevokingAll(true);
    const res = await gateway.revokeAllSessions();
    setRevokingAll(false);
    if (!res.ok) {
      addToast('error', res.message);
      return;
    }
    addToast('success', tr('sessions.signedOutAll'));
    await signOut();
  };

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmNewPassword) {
      addToast('error', tr('sessions.passwordMismatch'));
      return;
    }
    setPwBusy(true);
    const res = await gateway.changePassword(currentPassword, newPassword);
    setPwBusy(false);
    if (!res.ok) {
      addToast('error', res.message);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    addToast('success', tr('sessions.passwordChanged'));
    void loadSessions();
  };

  return (
    <>
      <Card variant="glass" padding={16}>
        <div className={styles.row} style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2>{tr('sessions.title')}</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>{tr('sessions.desc')}</p>
          </div>
          {sessions.length > 0 && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={revokingAll}
              onClick={() => void handleRevokeAll()}
            >
              {tr('sessions.signOutAll')}
            </Button>
          )}
        </div>
        {loading ? (
          <div style={{ padding: '12px 0' }}><Spinner size="sm" /></div>
        ) : sessions.length === 0 ? (
          <p style={{ margin: '10px 0 0', color: 'var(--muted)' }}>{tr('sessions.empty')}</p>
        ) : (
          <div className={styles.stack} style={{ marginTop: 12 }}>
            {sessions.map((item) => (
              <div key={item.id} className={styles.row} style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div className={styles.row} style={{ gap: 8 }}>
                    <strong>{summarizeDevice(item.userAgent)}</strong>
                    {item.isCurrent && <Badge variant="success">{tr('sessions.currentDevice')}</Badge>}
                  </div>
                  <small style={{ color: 'var(--muted)' }}>
                    {tr('sessions.lastActive')}: {formatDateTime(item.lastActiveAt)}
                    {item.ip ? ` · ${item.ip}` : ''}
                  </small>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  loading={busyId === item.id}
                  onClick={() => void handleRevokeOne(item)}
                >
                  {tr('sessions.logOutDevice')}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card variant="glass" padding={16}>
        <h2>{tr('sessions.passwordTitle')}</h2>
        <form onSubmit={(e) => void handleChangePassword(e)} className={styles.stack}>
          <label className={styles.stack} style={{ gap: 4 }}>
            <span>{tr('sessions.currentPassword')}</span>
            <input
              className={styles.input}
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </label>
          <label className={styles.stack} style={{ gap: 4 }}>
            <span>{tr('sessions.newPassword')}</span>
            <input
              className={styles.input}
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </label>
          <label className={styles.stack} style={{ gap: 4 }}>
            <span>{tr('sessions.confirmNewPassword')}</span>
            <input
              className={styles.input}
              type="password"
              minLength={8}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
          </label>
          <Button type="submit" loading={pwBusy}>{tr('sessions.changePasswordBtn')}</Button>
        </form>
      </Card>
    </>
  );
}
