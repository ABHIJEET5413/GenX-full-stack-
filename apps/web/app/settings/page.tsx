'use client';

import { useEffect, useState } from 'react';
import { Button, Spinner, useTheme, useToast } from '@genx/ui-kit';
import type { Theme } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type PresenceVisibility } from '../../lib/social-api';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell, LockedFeatureNotice } from '../../components/app-shell';
import { PrivacyNotifCard } from '../../components/privacy-notif-card';
import { PrivacySessionsCard } from '../../components/privacy-sessions-card';
import { SettingsInteractionsCard } from '../../components/settings-interactions-card';
import { SettingsRelationships } from '../../components/settings-relationships';
import styles from './settings.module.css';

type SettingsSection =
  | 'privacy'
  | 'interactions'
  | 'relationships'
  | 'notifications'
  | 'nearby'
  | 'sessions'
  | 'appearance'
  | 'data';

const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light'];

export default function SettingsPage() {
  const { authStatus, user } = useAuth();
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, tr } = useLocale();
  const { addToast } = useToast();

  const [section, setSection] = useState<SettingsSection>('privacy');
  const [loading, setLoading] = useState(true);
  const [ageYears, setAgeYears] = useState(21);
  const [privateAccount, setPrivateAccount] = useState(false);
  const [allowStrangerDms, setAllowStrangerDms] = useState(true);
  const [watchInvitePolicy, setWatchInvitePolicy] = useState<'EVERYONE' | 'FOLLOWING' | 'NOBODY'>('EVERYONE');
  const [presenceVisibility, setPresenceVisibility] = useState<PresenceVisibility>('EVERYONE');
  const [showActivityStatus, setShowActivityStatus] = useState(true);
  const [showNearby, setShowNearby] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (authStatus !== 'authenticated' || user?.accountType !== 'NORMAL') return;
    setLoading(true);
    void Promise.all([
      socialApi.privacySettings().catch(() => null),
      socialApi.myProfileEdit().catch(() => null),
      socialApi.getActivityStatus().catch(() => null),
      socialApi.getLocationStatus().catch(() => null),
    ])
      .then(([priv, meta, act, loc]) => {
        if (priv) {
          setAgeYears(priv.ageYears);
          setPrivateAccount(priv.privateAccount);
          setAllowStrangerDms(priv.allowStrangerDms);
          if (priv.watchInvitePolicy) setWatchInvitePolicy(priv.watchInvitePolicy);
        }
        if (meta) {
          setPrivateAccount(meta.isPrivate);
          setPresenceVisibility(meta.presenceVisibility);
        }
        if (act) setShowActivityStatus(act.showActivityStatus);
        if (loc) {
          setShowNearby(loc.showNearby);
          setHasLocation(loc.hasLocation);
        }
      })
      .finally(() => setLoading(false));
  }, [authStatus, user?.accountType]);

  const togglePrivate = async () => {
    const next = !privateAccount;
    setPrivateAccount(next);
    try {
      const res = await socialApi.updatePrivacySettings({ ageYears, privateAccount: next, allowStrangerDms, watchInvitePolicy });
      setPrivateAccount(res.privateAccount);
      setAllowStrangerDms(res.allowStrangerDms);
      if (res.watchInvitePolicy) setWatchInvitePolicy(res.watchInvitePolicy);
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      setPrivateAccount(!next);
      addToast('error', formatApiError(err));
    }
  };

  const changeWatchInvitePolicy = async (next: 'EVERYONE' | 'FOLLOWING' | 'NOBODY') => {
    const prev = watchInvitePolicy;
    setWatchInvitePolicy(next);
    try {
      const res = await socialApi.updatePrivacySettings({ ageYears, privateAccount, allowStrangerDms, watchInvitePolicy: next });
      if (res.watchInvitePolicy) setWatchInvitePolicy(res.watchInvitePolicy);
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      setWatchInvitePolicy(prev);
      addToast('error', formatApiError(err));
    }
  };

  const changePresence = async (next: PresenceVisibility) => {
    const prev = presenceVisibility;
    setPresenceVisibility(next);
    try {
      await socialApi.updatePresenceVisibility(next);
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      setPresenceVisibility(prev);
      addToast('error', formatApiError(err));
    }
  };

  const toggleActivity = async () => {
    const next = !showActivityStatus;
    setShowActivityStatus(next);
    try {
      await socialApi.setActivityStatus(next);
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      setShowActivityStatus(!next);
      addToast('error', formatApiError(err));
    }
  };

  const toggleNearby = async () => {
    const next = !showNearby;
    setShowNearby(next);
    try {
      const res = await socialApi.updateLocationVisibility(next);
      setShowNearby(res.showNearby);
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      setShowNearby(!next);
      addToast('error', formatApiError(err));
    }
  };

  const clearLocation = async () => {
    try {
      await socialApi.clearLocation();
      setHasLocation(false);
      setShowNearby(false);
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const handleExport = async () => {
    try {
      await socialApi.requestDataExport();
      addToast('success', 'Data export requested.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await socialApi.requestAccountDeletion();
      setConfirmDelete(false);
      addToast('success', 'Account deletion request submitted.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const navItems: Array<{ id: SettingsSection; label: string }> = [
    { id: 'privacy', label: tr('settingsPage.sectionPrivacy') },
    { id: 'interactions', label: tr('profileV2.interactionsTitle') },
    { id: 'relationships', label: tr('settingsPage.sectionRelationships') },
    { id: 'notifications', label: tr('settingsPage.sectionNotifications') },
    { id: 'nearby', label: tr('settingsPage.sectionNearby') },
    { id: 'sessions', label: tr('settingsPage.sectionSessions') },
    { id: 'appearance', label: tr('settingsPage.sectionAppearance') },
    { id: 'data', label: tr('settingsPage.sectionDataRights') },
  ];

  return (
    <AppShell>
      {authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS' ? (
        <LockedFeatureNotice feature={tr('settingsPage.title')} />
      ) : (
        <div className={styles.wrap}>
          <h1 className={styles.pageTitle}>{tr('settingsPage.title')}</h1>
          <div className={styles.layout}>
            <nav className={styles.sidebarNav} aria-label={tr('settingsPage.title')}>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.navBtn} ${section === item.id ? styles.navBtnActive : ''}`}
                  onClick={() => setSection(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className={styles.contentCol}>
              {loading && section === 'privacy' && <Spinner size="md" />}

              {!loading && section === 'privacy' && (
                <>
                  <div className={styles.sectionCard}>
                    <div className={styles.toggleRow}>
                      <div>
                        <h2>{tr('settingsPage.privateAccountTitle')}</h2>
                        <p className={styles.desc}>{tr('settingsPage.privateAccountDesc')}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={privateAccount}
                        aria-label={tr('settingsPage.privateAccountTitle')}
                        className={`${styles.switchBtn} ${privateAccount ? styles.switchOn : ''}`}
                        onClick={() => void togglePrivate()}
                      >
                        <span className={styles.switchKnob} />
                      </button>
                    </div>
                  </div>

                  <div className={styles.sectionCard}>
                    <h2>{tr('settingsPage.presenceVisibilityTitle')}</h2>
                    <select
                      aria-label={tr('settingsPage.presenceVisibilityTitle')}
                      className={styles.select}
                      value={presenceVisibility}
                      onChange={(e) => void changePresence(e.target.value as PresenceVisibility)}
                    >
                      <option value="EVERYONE">{tr('settingsPage.presenceEveryone')}</option>
                      <option value="FOLLOWERS">{tr('settingsPage.presenceFollowers')}</option>
                      <option value="NOBODY">{tr('settingsPage.presenceNobody')}</option>
                    </select>
                    <div className={styles.toggleRow}>
                      <span className={styles.desc}>Show activity status in DMs</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={showActivityStatus}
                        aria-label="Show activity status in DMs"
                        className={`${styles.switchBtn} ${showActivityStatus ? styles.switchOn : ''}`}
                        onClick={() => void toggleActivity()}
                      >
                        <span className={styles.switchKnob} />
                      </button>
                    </div>
                  </div>

                  <div className={styles.sectionCard}>
                    <h2>{tr('settingsPage.watchInvitePolicyTitle')}</h2>
                    <p className={styles.desc}>{tr('settingsPage.watchInvitePolicyDesc')}</p>
                    <select
                      aria-label={tr('settingsPage.watchInvitePolicyTitle')}
                      className={styles.select}
                      value={watchInvitePolicy}
                      onChange={(e) => void changeWatchInvitePolicy(e.target.value as 'EVERYONE' | 'FOLLOWING' | 'NOBODY')}
                      data-testid="settings-watch-invite-policy"
                    >
                      <option value="EVERYONE">{tr('settingsPage.watchInviteEveryone')}</option>
                      <option value="FOLLOWING">{tr('settingsPage.watchInviteFollowing')}</option>
                      <option value="NOBODY">{tr('settingsPage.watchInviteNobody')}</option>
                    </select>
                  </div>
                </>
              )}

              {section === 'interactions' && (
                <SettingsInteractionsCard onOpenRelationships={() => setSection('relationships')} />
              )}
              {section === 'relationships' && <SettingsRelationships />}
              {section === 'notifications' && <PrivacyNotifCard />}

              {section === 'nearby' && (
                <div className={styles.sectionCard}>
                  <div className={styles.toggleRow}>
                    <div>
                      <h2>{tr('settingsPage.sectionNearby')}</h2>
                      <p className={styles.desc}>Allow nearby users in Explore Nearby to discover your profile when location is shared.</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showNearby}
                      aria-label={tr('settingsPage.sectionNearby')}
                      className={`${styles.switchBtn} ${showNearby ? styles.switchOn : ''}`}
                      onClick={() => void toggleNearby()}
                    >
                      <span className={styles.switchKnob} />
                    </button>
                  </div>
                  <div>
                    <Button type="button" size="sm" variant="secondary" disabled={!hasLocation} onClick={() => void clearLocation()}>
                      Clear my location
                    </Button>
                  </div>
                </div>
              )}

              {section === 'sessions' && <PrivacySessionsCard />}

              {section === 'appearance' && (
                <div className={styles.sectionCard}>
                  <h2>{tr('settingsPage.sectionAppearance')}</h2>
                  <div className={styles.radioGroup}>
                    {THEME_OPTIONS.map((t) => (
                      <Button key={t} type="button" size="sm" variant={theme === t ? 'primary' : 'secondary'} onClick={() => setTheme(t)}>
                        {tr(`themes.${t}`)}
                      </Button>
                    ))}
                  </div>
                  <div className={styles.radioGroup}>
                    <Button type="button" size="sm" variant={locale === 'en' ? 'primary' : 'secondary'} onClick={() => setLocale('en')}>
                      English
                    </Button>
                    <Button type="button" size="sm" variant={locale === 'hi' ? 'primary' : 'secondary'} onClick={() => setLocale('hi')}>
                      हिन्दी (Hindi)
                    </Button>
                  </div>
                </div>
              )}

              {section === 'data' && (
                <div className={styles.sectionCard}>
                  <h2>{tr('settingsPage.sectionDataRights')}</h2>
                  <div className={styles.radioGroup}>
                    <Button type="button" size="sm" variant="secondary" onClick={() => void handleExport()}>
                      Export my data
                    </Button>
                    <Button type="button" size="sm" variant="danger" onClick={() => setConfirmDelete((v) => !v)}>
                      Delete account
                    </Button>
                  </div>
                  {confirmDelete && (
                    <div className={styles.radioGroup}>
                      <span className={styles.desc}>Confirm permanent account deletion request:</span>
                      <Button type="button" size="sm" variant="danger" onClick={() => void handleDeleteAccount()}>
                        Confirm DELETE
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
