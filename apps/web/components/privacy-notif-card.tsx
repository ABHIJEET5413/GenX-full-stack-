'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, PauseCircle } from 'lucide-react';
import { Button, Card, Spinner, Switch, useToast } from '@genx/ui-kit';
import type { NotificationPreferences } from '../lib/social-types';
import { formatApiError } from '../lib/error-messages';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';

const DEFAULT_PREFS: NotificationPreferences = {
  likes: true,
  comments: true,
  follows: true,
  messages: true,
};

const PAUSE_STORAGE_KEY = 'genx:notif-pause-all:v1';
const STORY_PREF_KEY = 'genx:notif-stories:v1';

const rowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: 'var(--bg)',
} as const;

export function PrivacyNotifCard({ embedded = false }: { embedded?: boolean }) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFS);
  const [pausedAll, setPausedAll] = useState(false);
  const [storyAlerts, setStoryAlerts] = useState(true);
  const [pushPerm, setPushPerm] = useState<NotificationPermission | 'unsupported'>('unsupported');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        setPausedAll(window.localStorage.getItem(PAUSE_STORAGE_KEY) === 'true');
        setStoryAlerts(window.localStorage.getItem(STORY_PREF_KEY) !== 'false');
      } catch { /* ignore */ }
      if ('Notification' in window) setPushPerm(Notification.permission);
    }
    let active = true;
    void socialApi
      .notificationPreferences()
      .then((res) => { if (active) setPrefs(res); })
      .catch(() => undefined)
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const persistPrefs = async (updated: NotificationPreferences, previous: NotificationPreferences) => {
    setPrefs(updated);
    setSaving(true);
    try {
      const saved = await socialApi.updateNotificationPreferences(updated);
      setPrefs(saved);
      addToast('success', tr('notifications.prefsSaved'));
    } catch (err) {
      setPrefs(previous);
      addToast('error', formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const togglePauseAll = async (nextPaused: boolean) => {
    setPausedAll(nextPaused);
    try { window.localStorage.setItem(PAUSE_STORAGE_KEY, String(nextPaused)); } catch { /* ignore */ }
    if (nextPaused) {
      await persistPrefs({ likes: false, comments: false, follows: false, messages: false }, prefs);
    } else {
      await persistPrefs({ likes: true, comments: true, follows: true, messages: true }, prefs);
    }
  };

  const toggleStoryAlerts = (next: boolean) => {
    setStoryAlerts(next);
    try { window.localStorage.setItem(STORY_PREF_KEY, String(next)); } catch { /* ignore */ }
    addToast('success', tr('notifications.prefsSaved'));
  };

  const requestPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setPushPerm(res);
      if (res === 'granted') addToast('success', tr('notifications.webPushEnabled'));
    } catch { /* ignore */ }
  };

  const rows: Array<{ key: keyof NotificationPreferences; label: string }> = [
    { key: 'likes', label: tr('notifications.prefsLikes') },
    { key: 'comments', label: tr('notifications.prefsComments') },
    { key: 'follows', label: tr('notifications.prefsFollows') },
    { key: 'messages', label: tr('notifications.prefsMessages') },
  ];

  const inner = loading ? (
    <div style={{ padding: '12px 0' }}><Spinner size="sm" /></div>
  ) : (
    <div style={{ display: 'grid', gap: 10 }}>
      <div style={rowStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <PauseCircle size={18} strokeWidth={1.8} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          <div style={{ display: 'grid', gap: 2 }}>
            <strong style={{ fontSize: 14 }}>{tr('notifications.pauseAll')}</strong>
            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{tr('notifications.pauseAllDesc')}</span>
          </div>
        </div>
        <Switch checked={pausedAll} disabled={saving} onChange={(next) => void togglePauseAll(next)} aria-label={tr('notifications.pauseAll')} />
      </div>

      {rows.map((item) => (
        <div key={item.key} style={rowStyle}>
          <span style={{ fontSize: 14 }}>{item.label}</span>
          <Switch
            checked={!pausedAll && prefs[item.key]}
            disabled={saving || pausedAll}
            onChange={(nextVal) => void persistPrefs({ ...prefs, [item.key]: nextVal }, prefs)}
            aria-label={item.label}
          />
        </div>
      ))}

      <div style={rowStyle}>
        <span style={{ fontSize: 14 }}>{tr('notifications.prefsStories')}</span>
        <Switch checked={!pausedAll && storyAlerts} disabled={pausedAll} onChange={toggleStoryAlerts} aria-label={tr('notifications.prefsStories')} />
      </div>

      <div style={rowStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          {pushPerm === 'granted' ? <Bell size={17} style={{ color: 'var(--accent)' }} /> : <BellOff size={17} style={{ color: 'var(--muted)' }} />}
          <div style={{ display: 'grid', gap: 2 }}>
            <strong style={{ fontSize: 14 }}>{tr('notifications.webPushTitle')}</strong>
            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              {pushPerm === 'granted'
                ? tr('notifications.webPushEnabled')
                : pushPerm === 'denied'
                  ? tr('notifications.webPushDenied')
                  : pushPerm === 'unsupported'
                    ? tr('notifications.webPushUnsupported')
                    : tr('notifications.webPushEnable')}
            </span>
          </div>
        </div>
        {pushPerm === 'default' && (
          <Button type="button" size="sm" variant="secondary" onClick={() => void requestPush()}>
            {tr('notifications.webPushEnable')}
          </Button>
        )}
      </div>
    </div>
  );

  if (embedded) return inner;

  return (
    <Card variant="glass" padding={16}>
      <h2 style={{ margin: '0 0 12px' }}>{tr('notifications.prefsTitle')}</h2>
      {inner}
    </Card>
  );
}
