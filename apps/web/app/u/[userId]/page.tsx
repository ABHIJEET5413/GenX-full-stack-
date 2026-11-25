'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar, Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { useLocale } from '../../../components/app-providers';
import { AppShell } from '../../../components/app-shell';
import { formatApiError, isOfflineError, shortUserId } from '../../../lib/error-messages';
import { socialApi, type PresenceStatus, type Profile, type RelationshipPreference } from '../../../lib/social-api';
import styles from './profile-view.module.css';

type LoadState = 'loading' | 'ready' | 'error' | 'offline';

export default function PublicProfilePage() {
  const params = useParams<{ userId: string }>();
  const router = useRouter();
  const userId = params?.userId ?? '';
  const { tr } = useLocale();
  const { addToast } = useToast();

  const [state, setState] = useState<LoadState>('loading');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [followState, setFollowState] = useState<'NONE' | 'FOLLOWING' | 'PENDING'>('NONE');
  const [blocked, setBlocked] = useState(false);
  const [prefs, setPrefs] = useState<Record<RelationshipPreference, boolean>>({
    MUTE: false,
    RESTRICT: false,
    CLOSE_FRIEND: false,
  });
  const [presence, setPresence] = useState<PresenceStatus | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    if (!userId) return;
    setState('loading');
    setErrorMsg('');
    try {
      const [prof, followingPage, cf, muted, restricted, pres] = await Promise.all([
        socialApi.getProfile(userId),
        socialApi.following(undefined, 50).catch(() => ({ items: [] })),
        socialApi.preferences('CLOSE_FRIEND', undefined, 50).catch(() => ({ items: [] })),
        socialApi.preferences('MUTE', undefined, 50).catch(() => ({ items: [] })),
        socialApi.preferences('RESTRICT', undefined, 50).catch(() => ({ items: [] })),
        socialApi.queryPresence([userId]).catch(() => ({ items: [] })),
      ]);
      setProfile(prof);
      const edge = followingPage.items.find((item) => item.userId === userId);
      setFollowState(edge ? edge.status : 'NONE');
      setPrefs({
        CLOSE_FRIEND: cf.items.some((item) => item.userId === userId),
        MUTE: muted.items.some((item) => item.userId === userId),
        RESTRICT: restricted.items.some((item) => item.userId === userId),
      });
      setPresence(pres.items[0]?.status ?? null);
      setState('ready');
    } catch (error) {
      setState(isOfflineError(error) ? 'offline' : 'error');
      setErrorMsg(formatApiError(error));
    }
  };

  useEffect(() => {
    void load();
  }, [userId]);

  const toggleFollow = async () => {
    setBusy(true);
    try {
      if (followState === 'NONE') {
        const res = await socialApi.follow(userId);
        setFollowState(res.status);
        addToast('success', res.status === 'PENDING' ? 'Follow request sent.' : 'Now following.');
      } else {
        await socialApi.unfollow(userId);
        setFollowState('NONE');
        addToast('info', 'Unfollowed.');
      }
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusy(false);
    }
  };

  const toggleBlock = async () => {
    setBusy(true);
    try {
      if (blocked) {
        await socialApi.unblock(userId);
        setBlocked(false);
        addToast('info', 'User unblocked.');
      } else {
        await socialApi.block(userId);
        setBlocked(true);
        setFollowState('NONE');
        addToast('warning', 'User blocked.');
      }
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusy(false);
    }
  };

  const togglePref = async (pref: RelationshipPreference) => {
    setBusy(true);
    const active = prefs[pref];
    try {
      if (active) await socialApi.removePreference(userId, pref);
      else await socialApi.setPreference(userId, pref);
      setPrefs((prev) => ({ ...prev, [pref]: !active }));
      addToast('success', `${pref.replace('_', ' ').toLowerCase()} updated.`);
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusy(false);
    }
  };

  const startMessage = async () => {
    setBusy(true);
    try {
      const me = await socialApi.myProfile();
      const conv = await socialApi.createConversation(me.userId === userId ? [me.userId, userId] : [me.userId, userId]);
      router.push(`/messages/${conv.id}`);
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      {state === 'loading' && (
        <Card variant="flat" padding={28} className={styles.state} role="status">
          <Spinner size="md" />
          <p>Loading profile…</p>
        </Card>
      )}

      {(state === 'error' || state === 'offline') && (
        <Card variant="flat" padding={28} className={styles.state} role="alert">
          <p>{state === 'offline' ? tr('feed.offline') : errorMsg}</p>
          <Button type="button" onClick={() => void load()}>Try again</Button>
        </Card>
      )}

      {state === 'ready' && profile && (
        <Card variant="glass" padding={24} className={styles.headerCard}>
          <div className={styles.topRow}>
            <Avatar
              name={profile.displayName}
              size="xl"
              {...(presence === 'ONLINE'
                ? { status: 'online' as const }
                : presence === 'OFFLINE'
                  ? { status: 'offline' as const }
                  : {})}
            />
            <div className={styles.identity}>
              <div className={styles.nameRow}>
                <h1>{profile.displayName}</h1>
                {profile.verifiedBadge && <Badge variant="accent">✓ {tr('profile.verified')}</Badge>}
                {profile.isPrivate && <Badge variant="default">Private</Badge>}
                {presence && <Badge variant={presence === 'ONLINE' ? 'success' : 'default'}>{presence}</Badge>}
              </div>
              <span className={styles.handle}>{shortUserId(profile.userId)}</span>
            </div>
          </div>

          <p className={styles.bio}>{profile.bio || 'No bio added yet.'}</p>

          {profile.canViewFullProfile === false && (
            <p className={styles.notice} role="status">
              This account is private. Follow to view full profile details.
            </p>
          )}

          <div className={styles.actions}>
            <Button type="button" disabled={busy || blocked} onClick={() => void toggleFollow()}>
              {followState === 'FOLLOWING'
                ? tr('profile.unfollow')
                : followState === 'PENDING'
                  ? tr('profile.requested')
                  : tr('profile.follow')}
            </Button>
            <Button type="button" variant="secondary" disabled={busy || blocked} onClick={() => void startMessage()}>
              Message
            </Button>
            <Button type="button" variant={prefs.CLOSE_FRIEND ? 'secondary' : 'ghost'} disabled={busy} onClick={() => void togglePref('CLOSE_FRIEND')}>
              {prefs.CLOSE_FRIEND ? '✓ Close Friend' : tr('profile.closeFriend')}
            </Button>
            <Button type="button" variant={prefs.MUTE ? 'secondary' : 'ghost'} disabled={busy} onClick={() => void togglePref('MUTE')}>
              {prefs.MUTE ? 'Unmute' : tr('profile.mute')}
            </Button>
            <Button type="button" variant={prefs.RESTRICT ? 'secondary' : 'ghost'} disabled={busy} onClick={() => void togglePref('RESTRICT')}>
              {prefs.RESTRICT ? 'Unrestrict' : tr('profile.restrict')}
            </Button>
            <Button type="button" variant={blocked ? 'secondary' : 'danger'} disabled={busy} onClick={() => void toggleBlock()}>
              {blocked ? 'Unblock' : tr('profile.block')}
            </Button>
          </div>
        </Card>
      )}
    </AppShell>
  );
}
