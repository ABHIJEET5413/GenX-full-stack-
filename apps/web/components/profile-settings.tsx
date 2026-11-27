'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Input, Spinner, Tabs, useToast } from '@genx/ui-kit';
import { formatApiError, isOfflineError, shortUserId } from '../lib/error-messages';
import {
  socialApi,
  type FeedPost,
  type PreferenceEdge,
  type PresenceVisibility,
  type Profile,
  type RelationshipEdge,
  type RelationshipPreference,
} from '../lib/social-api';
import { useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { CONTENT_PUBLISHED_EVENT } from './post-composer';
import { SecurityCard } from './security-card';
import styles from './profile-settings.module.css';

type ViewState = 'loading' | 'ready' | 'new' | 'error' | 'offline';
const PREF_TABS: readonly { key: RelationshipPreference; label: string }[] = [
  { key: 'CLOSE_FRIEND', label: 'Close Friends' },
  { key: 'MUTE', label: 'Muted' },
  { key: 'RESTRICT', label: 'Restricted' },
];

export function ProfileSettings() {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [state, setState] = useState<ViewState>('loading');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [verifiedBadge, setVerifiedBadge] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<string | undefined>(undefined);
  const [presenceVisibility, setPresenceVisibility] = useState<PresenceVisibility>('EVERYONE');
  const [verificationReason, setVerificationReason] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [requests, setRequests] = useState<RelationshipEdge[]>([]);
  const [suggestions, setSuggestions] = useState<Profile[]>([]);
  const [myPosts, setMyPosts] = useState<FeedPost[]>([]);
  const [prefsByType, setPrefsByType] = useState<Record<RelationshipPreference, PreferenceEdge[]>>({
    CLOSE_FRIEND: [],
    MUTE: [],
    RESTRICT: [],
  });
  const [followingId, setFollowingId] = useState<string | null>(null);

  const hydrate = async (): Promise<void> => {
    setState('loading');
    setNotice('');
    try {
      const [profile, followerPage, followingPage, suggestionPage, postsPage, reqPage, cfPage, mutePage, restrictPage] =
        await Promise.all([
          socialApi.myProfile(),
          socialApi.followers(),
          socialApi.following(),
          socialApi.suggestions(),
          socialApi.myPosts(undefined, 12).catch(() => ({ items: [] as FeedPost[] })),
          socialApi.followRequests().catch(() => ({ items: [] as RelationshipEdge[] })),
          socialApi.preferences('CLOSE_FRIEND').catch(() => ({ items: [] as PreferenceEdge[] })),
          socialApi.preferences('MUTE').catch(() => ({ items: [] as PreferenceEdge[] })),
          socialApi.preferences('RESTRICT').catch(() => ({ items: [] as PreferenceEdge[] })),
        ]);
      setDisplayName(profile.displayName);
      setBio(profile.bio ?? '');
      setIsPrivate(profile.isPrivate);
      setVerifiedBadge(profile.verifiedBadge);
      setVerificationStatus(profile.verificationStatus);
      setPresenceVisibility(profile.presenceVisibility ?? 'EVERYONE');
      setFollowers(followerPage.items.length);
      setFollowing(followingPage.items.length);
      setSuggestions(suggestionPage.items);
      setMyPosts(postsPage.items.filter((item) => item.kind !== 'REEL'));
      setRequests(reqPage.items);
      setPrefsByType({ CLOSE_FRIEND: cfPage.items, MUTE: mutePage.items, RESTRICT: restrictPage.items });
      setState('ready');
    } catch (error) {
      if (error instanceof Error && error.message === 'PROFILE_NOT_FOUND') {
        setState('new');
        setNotice(formatApiError(error));
        return;
      }
      setState(isOfflineError(error) ? 'offline' : 'error');
      setNotice(formatApiError(error));
    }
  };

  useEffect(() => {
    void hydrate();
  }, []);

  useEffect(() => {
    const onPublished = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string; scheduled?: boolean }>).detail;
      if (detail?.kind === 'POST' && !detail.scheduled) {
        void socialApi.myPosts(undefined, 12)
          .then((page) => setMyPosts(page.items.filter((item) => item.kind !== 'REEL')))
          .catch(() => undefined);
      }
    };
    window.addEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
    return () => window.removeEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
  }, []);

  const save = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await socialApi.updateProfile({ displayName: displayName.trim(), bio: bio.trim() || undefined, isPrivate });
      await socialApi.updatePresenceVisibility(presenceVisibility).catch(() => undefined);
      setState('ready');
      setNotice('Profile, privacy, and presence visibility saved.');
      addToast('success', 'Settings saved.');
    } catch (error) {
      const detail = formatApiError(error);
      setNotice(detail);
      addToast('error', detail);
    } finally {
      setSaving(false);
    }
  };

  const respondRequest = async (requesterId: string, action: 'ACCEPT' | 'DECLINE') => {
    try {
      await socialApi.respondFollowRequest(requesterId, action);
      setRequests((prev) => prev.filter((item) => item.userId !== requesterId));
      if (action === 'ACCEPT') setFollowers((c) => c + 1);
      addToast('success', action === 'ACCEPT' ? 'Follow request accepted.' : 'Follow request declined.');
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const removePref = async (targetUserId: string, preference: RelationshipPreference) => {
    try {
      await socialApi.removePreference(targetUserId, preference);
      setPrefsByType((prev) => ({
        ...prev,
        [preference]: prev[preference].filter((edge) => edge.userId !== targetUserId),
      }));
      addToast('success', 'Preference removed.');
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const submitVerification = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const res = await socialApi.requestVerification(verificationReason.trim());
      setVerificationStatus(res.status);
      setVerificationReason('');
      addToast('success', 'Verification request submitted.');
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const follow = async (profile: Profile): Promise<void> => {
    setFollowingId(profile.userId);
    try {
      const result = await socialApi.follow(profile.userId);
      setSuggestions((current) => current.filter((entry) => entry.userId !== profile.userId));
      setFollowing((current) => current + 1);
      addToast('success', result.status === 'PENDING' ? `Requested ${profile.displayName}.` : `Following ${profile.displayName}.`);
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setFollowingId(null);
    }
  };

  return (
    <AppShell>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>YOUR SPACE, YOUR RULES</p>
        <div className={styles.titleRow}>
          <h1>Profile &amp; privacy</h1>
          {verifiedBadge && <Badge variant="accent">✓ {tr('profile.verified')}</Badge>}
          {verificationStatus && !verifiedBadge && <Badge variant="warning">Verification: {verificationStatus}</Badge>}
        </div>
        <p className={styles.muted}>Control how you appear on GenX, manage follow requests, security, and preferences.</p>
      </section>

      {state === 'loading' && (
        <Card variant="flat" padding={28} className={styles.state} role="status">
          <Spinner size="md" />
          <p>Loading your settings…</p>
        </Card>
      )}

      {(state === 'error' || state === 'offline') && (
        <Card variant="flat" padding={28} className={styles.state} role="alert">
          <p>{state === 'offline' ? tr('feed.offline') : notice}</p>
          <Button type="button" onClick={() => void hydrate()}>Try again</Button>
        </Card>
      )}

      {(state === 'ready' || state === 'new') && (
        <div className={styles.grid}>
          <Card variant="glass" padding={22} className={styles.card}>
            <h2>{state === 'new' ? 'Create your profile' : 'Edit your profile'}</h2>
            <form onSubmit={save} className={styles.form}>
              <Input label={tr('profile.displayName')} value={displayName} onChange={(e) => setDisplayName(e.target.value)} minLength={1} maxLength={80} required />
              <Input label={tr('profile.bio')} inputType="textarea" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} placeholder="A little about you" />
              <label className={styles.toggle}>
                <input checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} type="checkbox" />
                <span><strong>{tr('profile.privateAccount')}</strong><small>Approve new followers before they view your posts.</small></span>
              </label>
              <label className={styles.selectLabel}>
                <span>Presence visibility</span>
                <select className={styles.select} value={presenceVisibility} onChange={(e) => setPresenceVisibility(e.target.value as PresenceVisibility)}>
                  <option value="EVERYONE">EVERYONE</option>
                  <option value="FOLLOWERS">FOLLOWERS</option>
                  <option value="NOBODY">NOBODY</option>
                </select>
              </label>
              <Button loading={saving} disabled={!displayName.trim()} type="submit">Save settings</Button>
              {notice && <p className={styles.notice} role="status">{notice}</p>}
            </form>
          </Card>

          <Card variant="flat" padding={22} className={styles.card}>
            <h2>Your network &amp; {tr('profile.requests')}</h2>
            <dl className={styles.stats}>
              <div><dt>Followers</dt><dd>{followers}</dd></div>
              <div><dt>{tr('profile.following')}</dt><dd>{following}</dd></div>
            </dl>
            {requests.length === 0 ? (
              <p className={styles.muted}>No incoming follow requests.</p>
            ) : (
              <ul className={styles.list}>
                {requests.map((req) => (
                  <li key={req.userId} className={styles.listRow}>
                    <Link href={`/u/${req.userId}`} className={styles.userLink}>{shortUserId(req.userId)}</Link>
                    <div className={styles.rowBtns}>
                      <Button type="button" size="sm" onClick={() => void respondRequest(req.userId, 'ACCEPT')}>Accept</Button>
                      <Button type="button" size="sm" variant="ghost" onClick={() => void respondRequest(req.userId, 'DECLINE')}>Decline</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card variant="flat" padding={22} className={styles.card}>
            <h2>Relationship preferences</h2>
            <Tabs
              items={PREF_TABS.map((tab) => ({
                key: tab.key,
                label: `${tab.label} (${prefsByType[tab.key].length})`,
                content: prefsByType[tab.key].length === 0 ? (
                  <p className={styles.muted}>No accounts in {tab.label}.</p>
                ) : (
                  <ul className={styles.list}>
                    {prefsByType[tab.key].map((edge) => (
                      <li key={edge.userId} className={styles.listRow}>
                        <Link href={`/u/${edge.userId}`} className={styles.userLink}>{shortUserId(edge.userId)}</Link>
                        <Button type="button" size="sm" variant="secondary" onClick={() => void removePref(edge.userId, edge.preference)}>Remove</Button>
                      </li>
                    ))}
                  </ul>
                ),
              }))}
            />
          </Card>

          <Card variant="flat" padding={22} className={styles.card}>
            <h2>Request verification</h2>
            <form onSubmit={submitVerification} className={styles.form}>
              <Input
                label="Verification details (min 10 characters)"
                inputType="textarea"
                value={verificationReason}
                onChange={(e) => setVerificationReason(e.target.value)}
                minLength={10}
                maxLength={500}
                placeholder="Share why this account represents a public figure, creator, or brand."
                required
              />
              <Button type="submit" variant="secondary" disabled={verificationReason.trim().length < 10}>
                Submit verification request
              </Button>
            </form>
          </Card>

          <SecurityCard />

          <Card variant="flat" padding={22} className={styles.card}>
            <h2>Your posts</h2>
            {myPosts.length === 0 ? (
              <p className={styles.muted}>No posts published yet.</p>
            ) : (
              <ul className={styles.list}>
                {myPosts.map((post) => (
                  <li key={post.id} className={styles.listRow}>
                    <div>
                      <Link href={`/post/${post.id}`} className={styles.userLink}>
                        <strong>{post.caption?.slice(0, 60) || 'View post'}</strong>
                      </Link>
                      <small className={styles.subText}>{new Date(post.createdAt).toLocaleString()}</small>
                    </div>
                    <Badge variant="default">{post.media.length} media</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card variant="flat" padding={22} className={styles.card}>
            <h2>Discover people</h2>
            {suggestions.length === 0 ? (
              <p className={styles.muted}>No public profiles to suggest yet.</p>
            ) : (
              <ul className={styles.list}>
                {suggestions.map((profile) => (
                  <li key={profile.userId} className={styles.listRow}>
                    <div>
                      <Link href={`/u/${profile.userId}`} className={styles.userLink}><strong>{profile.displayName}</strong></Link>
                      <small className={styles.subText}>{profile.bio || 'New to GenX'}</small>
                    </div>
                    <Button type="button" size="sm" loading={followingId === profile.userId} onClick={() => void follow(profile)}>
                      {tr('profile.follow')}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </AppShell>
  );
}
