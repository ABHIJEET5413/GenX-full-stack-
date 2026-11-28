'use client';

import { useEffect, useState } from 'react';
import { Card, Spinner, useToast } from '@genx/ui-kit';
import type { NotificationPreferences } from '../lib/social-types';
import { formatApiError } from '../lib/error-messages';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from '../app/play/play.module.css';

const DEFAULT_PREFS: NotificationPreferences = {
  likes: true,
  comments: true,
  follows: true,
  messages: true,
};

export function PrivacyNotifCard() {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void socialApi
      .notificationPreferences()
      .then((res) => { if (active) setPrefs(res); })
      .catch(() => undefined)
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const togglePref = async (key: keyof NotificationPreferences, nextVal: boolean) => {
    const previous = prefs;
    const updated = { ...prefs, [key]: nextVal };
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

  const rows: Array<{ key: keyof NotificationPreferences; label: string }> = [
    { key: 'likes', label: tr('notifications.prefsLikes') },
    { key: 'comments', label: tr('notifications.prefsComments') },
    { key: 'follows', label: tr('notifications.prefsFollows') },
    { key: 'messages', label: tr('notifications.prefsMessages') },
  ];

  return (
    <Card variant="glass" padding={16}>
      <h2>{tr('notifications.prefsTitle')}</h2>
      {loading ? (
        <div style={{ padding: '8px 0' }}><Spinner size="sm" /></div>
      ) : (
        <div className={styles.stack} style={{ marginTop: 8 }}>
          {rows.map((item) => (
            <label key={item.key} className={styles.row}>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                disabled={saving}
                onChange={(e) => void togglePref(item.key, e.target.checked)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      )}
    </Card>
  );
}
