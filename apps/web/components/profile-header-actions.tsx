'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button, Modal, useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import type { DmReportReason } from '../lib/dm-types';
import { socialApi, type ProfileV2View } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from './profile-view.module.css';

export function ProfileHeaderActions({
  profile,
  onProfileChange,
  onBlocked,
}: {
  profile: ProfileV2View;
  onProfileChange: (updater: (prev: ProfileV2View) => ProfileV2View) => void;
  onBlocked: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [followMenuOpen, setFollowMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<DmReportReason>('SPAM');
  const [reportDetails, setReportDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (ev: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target as Node)) {
        setFollowMenuOpen(false);
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  if (profile.isOwnProfile) {
    return (
      <div className={styles.actionsRow}>
        <Link href="/profile/edit" className={styles.actionFill}>
          {tr('profileV2.editProfile')}
        </Link>
        <Link href="/archive" className={styles.actionFill}>
          {tr('profileV2.viewArchive')}
        </Link>
      </div>
    );
  }

  const handleFollowAction = async () => {
    if (profile.followStatus === 'FOLLOWING') {
      setFollowMenuOpen((v) => !v);
      setMoreMenuOpen(false);
      return;
    }
    if (profile.followStatus === 'PENDING') {
      const prevStatus = profile.followStatus;
      onProfileChange((p) => ({ ...p, followStatus: 'NONE' }));
      try {
        await socialApi.unfollow(profile.userId);
      } catch (err) {
        onProfileChange((p) => ({ ...p, followStatus: prevStatus }));
        addToast('error', formatApiError(err));
      }
      return;
    }
    onProfileChange((p) => ({ ...p, followStatus: p.isPrivate ? 'PENDING' : 'FOLLOWING' }));
    try {
      const res = await socialApi.follow(profile.userId);
      onProfileChange((p) => ({
        ...p,
        followStatus: res.status,
        followersCount: res.status === 'FOLLOWING' ? p.followersCount + 1 : p.followersCount,
        canViewPosts: res.status === 'FOLLOWING' ? true : p.canViewPosts,
      }));
    } catch (err) {
      onProfileChange((p) => ({ ...p, followStatus: 'NONE' }));
      addToast('error', formatApiError(err));
    }
  };

  const handleUnfollow = async () => {
    setFollowMenuOpen(false);
    const wasFollowing = profile.followStatus === 'FOLLOWING';
    onProfileChange((p) => ({
      ...p,
      followStatus: 'NONE',
      followersCount: wasFollowing ? Math.max(0, p.followersCount - 1) : p.followersCount,
      canViewPosts: !p.isPrivate,
    }));
    try {
      await socialApi.unfollow(profile.userId);
    } catch (err) {
      onProfileChange((p) => ({
        ...p,
        followStatus: wasFollowing ? 'FOLLOWING' : 'NONE',
        followersCount: wasFollowing ? p.followersCount + 1 : p.followersCount,
        canViewPosts: true,
      }));
      addToast('error', formatApiError(err));
    }
  };

  const togglePreference = async (pref: 'CLOSE_FRIEND' | 'MUTE' | 'RESTRICT') => {
    setFollowMenuOpen(false);
    setMoreMenuOpen(false);
    const active =
      pref === 'CLOSE_FRIEND'
        ? profile.isCloseFriend
        : pref === 'MUTE'
          ? profile.isMuted
          : profile.isRestricted;
    try {
      if (active) await socialApi.removePreference(profile.userId, pref);
      else await socialApi.setPreference(profile.userId, pref);
      onProfileChange((p) => ({
        ...p,
        isCloseFriend: pref === 'CLOSE_FRIEND' ? !active : p.isCloseFriend,
        isMuted: pref === 'MUTE' ? !active : p.isMuted,
        isRestricted: pref === 'RESTRICT' ? !active : p.isRestricted,
      }));
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const handleBlock = async () => {
    setMoreMenuOpen(false);
    try {
      await socialApi.dmBlockUser(profile.userId);
      addToast('success', tr('profileV2.blockUser'));
      onBlocked();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const handleCopyLink = async () => {
    setMoreMenuOpen(false);
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/u/${profile.username}`;
    try {
      await navigator.clipboard.writeText(url);
      addToast('success', tr('profileV2.linkCopied'));
    } catch {
      addToast('info', url);
    }
  };

  const submitReport = async () => {
    setBusy(true);
    try {
      await socialApi.dmReportUser({
        targetUserId: profile.userId,
        reason: reportReason,
        ...(reportDetails.trim() ? { details: reportDetails.trim() } : {}),
      });
      setReportOpen(false);
      setReportDetails('');
      addToast('success', 'Report submitted.');
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const followLabel =
    profile.followStatus === 'FOLLOWING'
      ? `${tr('profileV2.following')} ▾`
      : profile.followStatus === 'PENDING'
        ? tr('profileV2.requested')
        : profile.followsMe
          ? tr('profileV2.followBack')
          : tr('profileV2.follow');

  const messageHref = `/messages/new?to=${encodeURIComponent(profile.userId)}&username=${encodeURIComponent(profile.username)}&name=${encodeURIComponent(profile.name)}`;

  return (
    <div ref={wrapRef} className={styles.actionsRow}>
      <div className={styles.menuWrap}>
        <button
          type="button"
          className={`${styles.actionFill} ${profile.followStatus === 'NONE' ? styles.actionPrimary : ''}`}
          aria-expanded={profile.followStatus === 'FOLLOWING' ? followMenuOpen : undefined}
          onClick={() => void handleFollowAction()}
        >
          {followLabel}
        </button>
        {followMenuOpen && profile.followStatus === 'FOLLOWING' && (
          <div className={styles.dropdown} role="menu">
            <button
              type="button"
              className={styles.dropItem}
              onClick={() => void togglePreference('CLOSE_FRIEND')}
            >
              {profile.isCloseFriend ? tr('profileV2.removeCloseFriend') : tr('profileV2.addCloseFriend')}
            </button>
            <button
              type="button"
              className={styles.dropItem}
              onClick={() => void togglePreference('MUTE')}
            >
              {profile.isMuted ? tr('profileV2.unmuteUser') : tr('profileV2.muteUser')}
            </button>
            <button
              type="button"
              className={`${styles.dropItem} ${styles.dropDanger}`}
              onClick={() => void handleUnfollow()}
            >
              {tr('profileV2.unfollow')}
            </button>
          </div>
        )}
      </div>

      <Link href={messageHref} className={styles.actionFill}>
        {tr('profileV2.message')}
      </Link>

      <div style={{ position: 'relative' }}>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="More options"
          aria-expanded={moreMenuOpen}
          onClick={() => {
            setMoreMenuOpen((v) => !v);
            setFollowMenuOpen(false);
          }}
        >
          ⋯
        </button>
        {moreMenuOpen && (
          <div className={styles.dropdown} role="menu">
            <button type="button" className={`${styles.dropItem} ${styles.dropDanger}`} onClick={() => void handleBlock()}>
              {tr('profileV2.blockUser')}
            </button>
            <button
              type="button"
              className={`${styles.dropItem} ${styles.dropDanger}`}
              onClick={() => {
                setMoreMenuOpen(false);
                setReportOpen(true);
              }}
            >
              {tr('profileV2.reportUser')}
            </button>
            <button type="button" className={styles.dropItem} onClick={() => void togglePreference('RESTRICT')}>
              {profile.isRestricted ? tr('profileV2.unrestrictUser') : tr('profileV2.restrictUser')}
            </button>
            <button type="button" className={styles.dropItem} onClick={() => void handleCopyLink()}>
              {tr('profileV2.copyLink')}
            </button>
          </div>
        )}
      </div>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title={tr('profileV2.reportUser')} size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value as DmReportReason)}
            aria-label="Report reason"
            style={{ height: 38, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)' }}
          >
            <option value="SPAM">Spam</option>
            <option value="FAKE_ACCOUNT">Fake account</option>
            <option value="HARASSMENT">Harassment</option>
            <option value="OTHER">Other</option>
          </select>
          <textarea
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Optional details…"
            style={{ padding: 10, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)', font: 'inherit' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button type="button" variant="ghost" size="sm" onClick={() => setReportOpen(false)}>
              {tr('profileV2.cancel')}
            </Button>
            <Button type="button" variant="danger" size="sm" loading={busy} onClick={() => void submitReport()}>
              {tr('profileV2.reportUser')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
