'use client';

import { useEffect, useState } from 'react';
import { Button, Switch, useToast } from '@genx/ui-kit';
import { useLocale } from './app-providers';
import styles from '../app/settings/settings.module.css';

type AudienceScope = 'EVERYONE' | 'FOLLOWERS' | 'NONE';

type InteractionPrefs = {
  commentsScope: AudienceScope;
  tagsScope: AudienceScope;
  mentionsScope: AudienceScope;
  autoApproveTags: boolean;
  hideStoryReshares: boolean;
};

const STORAGE_KEY = 'genx:interaction-prefs:v1';

const DEFAULT_PREFS: InteractionPrefs = {
  commentsScope: 'EVERYONE',
  tagsScope: 'EVERYONE',
  mentionsScope: 'EVERYONE',
  autoApproveTags: true,
  hideStoryReshares: false,
};

export function SettingsInteractionsCard({ onOpenRelationships }: { onOpenRelationships: () => void }) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [prefs, setPrefs] = useState<InteractionPrefs>(DEFAULT_PREFS);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<InteractionPrefs>;
      setPrefs({ ...DEFAULT_PREFS, ...parsed });
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updatePrefs = (patch: Partial<InteractionPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
    addToast('success', tr('settingsPage.privacySaved'));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className={styles.sectionCard}>
        <h2>{tr('feed.commentsTitle')}</h2>
        <select
          aria-label={tr('feed.commentsTitle')}
          className={styles.select}
          value={prefs.commentsScope}
          onChange={(e) => updatePrefs({ commentsScope: e.target.value as AudienceScope })}
        >
          <option value="EVERYONE">Everyone</option>
          <option value="FOLLOWERS">People you follow</option>
          <option value="NONE">Off</option>
        </select>
      </div>

      <div className={styles.sectionCard}>
        <h2>{tr('profileV2.whoCanTagLabel')}</h2>
        <select
          aria-label={tr('profileV2.whoCanTagLabel')}
          className={styles.select}
          value={prefs.tagsScope}
          onChange={(e) => updatePrefs({ tagsScope: e.target.value as AudienceScope })}
        >
          <option value="EVERYONE">Allow tags from everyone</option>
          <option value="FOLLOWERS">Allow tags from people you follow</option>
          <option value="NONE">Don&apos;t allow tags</option>
        </select>
        <div style={{ marginTop: 10 }}>
          <Switch
            checked={prefs.autoApproveTags}
            onChange={(val) => updatePrefs({ autoApproveTags: val })}
            label="Manually approve tags"
            description="Choose who appears on your Tagged tab before showing publicly."
          />
        </div>
      </div>

      <div className={styles.sectionCard}>
        <h2>{tr('profileV2.whoCanMentionLabel')}</h2>
        <select
          aria-label={tr('profileV2.whoCanMentionLabel')}
          className={styles.select}
          value={prefs.mentionsScope}
          onChange={(e) => updatePrefs({ mentionsScope: e.target.value as AudienceScope })}
        >
          <option value="EVERYONE">Everyone</option>
          <option value="FOLLOWERS">People you follow</option>
          <option value="NONE">No one</option>
        </select>
      </div>

      <div className={styles.sectionCard}>
        <h2>{tr('profileV2.hideStoryFromLabel')}</h2>
        <p className={styles.desc}>
          Manage Close Friends, muted accounts, and restricted users to control who sees your stories.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          <Switch
            checked={prefs.hideStoryReshares}
            onChange={(val) => updatePrefs({ hideStoryReshares: val })}
            label="Disable story sharing to DMs"
          />
          <div>
            <Button type="button" size="sm" variant="secondary" onClick={onOpenRelationships}>
              Manage muted &amp; close friends
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
