'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, Modal, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';
import s from './follow-button.module.css';

export type FollowUiState = 'NONE' | 'PENDING' | 'FOLLOWING';
export type FollowClickIntent =
  | 'follow'
  | 'confirm-cancel-request'
  | 'toggle-profile-menu'
  | 'confirm-unfollow-private'
  | 'unfollow-direct';

export function resolveFollowButtonLabelKey(
  state: FollowUiState,
  followsMe: boolean,
): 'profileV2.following' | 'profileV2.requested' | 'profileV2.followBack' | 'profileV2.follow' {
  if (state === 'FOLLOWING') return 'profileV2.following';
  if (state === 'PENDING') return 'profileV2.requested';
  return followsMe ? 'profileV2.followBack' : 'profileV2.follow';
}

export function resolveFollowButtonClickIntent(
  state: FollowUiState,
  variant: 'button' | 'profile',
  targetIsPrivate: boolean,
): FollowClickIntent {
  if (state === 'NONE') return 'follow';
  if (state === 'PENDING') return 'confirm-cancel-request';
  if (variant === 'profile') return 'toggle-profile-menu';
  return targetIsPrivate ? 'confirm-unfollow-private' : 'unfollow-direct';
}

export interface FollowStateChangePayload {
  followStatus: FollowUiState;
  targetIsPrivate: boolean;
  followsMe: boolean;
  followersDelta: number;
  canViewPosts?: boolean;
}

export function FollowButton({
  targetUserId,
  targetUsername,
  initialState,
  followsMe = false,
  targetIsPrivate = false,
  size = 'sm',
  variant = 'button',
  isCloseFriend = false,
  isMuted = false,
  onTogglePreference,
  onStateChange,
  disabled = false,
}: {
  targetUserId: string;
  targetUsername: string;
  initialState: FollowUiState;
  followsMe?: boolean;
  targetIsPrivate?: boolean;
  size?: 'sm' | 'md' | 'fill';
  variant?: 'button' | 'profile';
  isCloseFriend?: boolean;
  isMuted?: boolean;
  onTogglePreference?: (pref: 'CLOSE_FRIEND' | 'MUTE') => Promise<void> | void;
  onStateChange?: (next: FollowStateChangePayload) => void;
  disabled?: boolean;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [state, setState] = useState<FollowUiState>(initialState);
  const [privateFlag, setPrivateFlag] = useState<boolean>(targetIsPrivate);
  const [followsBackFlag, setFollowsBackFlag] = useState<boolean>(followsMe);
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmKind, setConfirmKind] = useState<'cancel-request' | 'unfollow-private' | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setState(initialState);
  }, [initialState]);

  useEffect(() => {
    setPrivateFlag(targetIsPrivate);
  }, [targetIsPrivate]);

  useEffect(() => {
    setFollowsBackFlag(followsMe);
  }, [followsMe]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (ev: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target as Node)) setMenuOpen(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const executeFollow = async () => {
    if (busy || disabled) return;
    setBusy(true);
    try {
      const res = await socialApi.followUser(targetUserId);
      const nextStatus: FollowUiState = res.state === 'REQUESTED' || res.status === 'PENDING' ? 'PENDING' : 'FOLLOWING';
      const resolvedPrivate = Boolean(res.targetIsPrivate);
      const resolvedFollowsMe = Boolean(res.followsMe);
      setState(nextStatus);
      setPrivateFlag(resolvedPrivate);
      setFollowsBackFlag(resolvedFollowsMe);
      onStateChange?.({
        followStatus: nextStatus,
        targetIsPrivate: resolvedPrivate,
        followsMe: resolvedFollowsMe,
        followersDelta: nextStatus === 'FOLLOWING' ? 1 : 0,
        ...(nextStatus === 'FOLLOWING' ? { canViewPosts: true } : {}),
      });
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const executeUnfollowOrCancel = async () => {
    if (busy || disabled) return;
    const wasFollowing = state === 'FOLLOWING';
    setConfirmKind(null);
    setMenuOpen(false);
    setBusy(true);
    try {
      const res = await socialApi.unfollowUser(targetUserId);
      const resolvedPrivate = Boolean(res.targetIsPrivate ?? privateFlag);
      const resolvedFollowsMe = Boolean(res.followsMe ?? followsBackFlag);
      setState('NONE');
      setPrivateFlag(resolvedPrivate);
      setFollowsBackFlag(resolvedFollowsMe);
      onStateChange?.({
        followStatus: 'NONE',
        targetIsPrivate: resolvedPrivate,
        followsMe: resolvedFollowsMe,
        followersDelta: wasFollowing ? -1 : 0,
        canViewPosts: !resolvedPrivate,
      });
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleClick = () => {
    if (busy || disabled) return;
    const intent = resolveFollowButtonClickIntent(state, variant, privateFlag);
    if (intent === 'follow') void executeFollow();
    else if (intent === 'confirm-cancel-request') setConfirmKind('cancel-request');
    else if (intent === 'toggle-profile-menu') setMenuOpen((v) => !v);
    else if (intent === 'confirm-unfollow-private') setConfirmKind('unfollow-private');
    else void executeUnfollowOrCancel();
  };

  const labelKey = resolveFollowButtonLabelKey(state, followsBackFlag);
  const label =
    state === 'FOLLOWING' && variant === 'profile'
      ? `${tr(labelKey)} ▾`
      : tr(labelKey);

  const sizeClass = size === 'fill' ? s.btnFill : size === 'md' ? s.btnMd : s.btnSm;
  const styleClass =
    state === 'NONE' ? s.btnPrimary : state === 'PENDING' ? s.btnRequested : s.btnFollowing;

  return (
    <div ref={wrapRef} className={`${s.wrap} ${size === 'fill' ? s.wrapFill : ''}`}>
      <button
        type="button"
        className={`${s.btn} ${sizeClass} ${styleClass}`}
        disabled={busy || disabled}
        aria-busy={busy}
        aria-expanded={variant === 'profile' && state === 'FOLLOWING' ? menuOpen : undefined}
        data-follow-state={state}
        data-testid={`follow-btn-${targetUserId}`}
        onClick={handleClick}
      >
        {busy ? <Spinner size="sm" /> : label}
      </button>

      {menuOpen && variant === 'profile' && state === 'FOLLOWING' && (
        <div className={s.dropdown} role="menu">
          {onTogglePreference && (
            <>
              <button
                type="button"
                role="menuitem"
                className={s.dropItem}
                onClick={() => {
                  setMenuOpen(false);
                  void onTogglePreference('CLOSE_FRIEND');
                }}
              >
                {isCloseFriend ? tr('profileV2.removeCloseFriend') : tr('profileV2.addCloseFriend')}
              </button>
              <button
                type="button"
                role="menuitem"
                className={s.dropItem}
                onClick={() => {
                  setMenuOpen(false);
                  void onTogglePreference('MUTE');
                }}
              >
                {isMuted ? tr('profileV2.unmuteUser') : tr('profileV2.muteUser')}
              </button>
            </>
          )}
          <button
            type="button"
            role="menuitem"
            className={`${s.dropItem} ${s.dropDanger}`}
            onClick={() => {
              setMenuOpen(false);
              if (privateFlag) setConfirmKind('unfollow-private');
              else void executeUnfollowOrCancel();
            }}
          >
            {tr('profileV2.unfollow')}
          </button>
        </div>
      )}

      <Modal
        open={confirmKind === 'cancel-request'}
        onClose={() => setConfirmKind(null)}
        title={tr('profileV2.cancelRequestTitle')}
        size="sm"
      >
        <div className={s.modalBody}>
          <div className={s.modalActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmKind(null)}>
              {tr('profileV2.cancelRequestKeep')}
            </Button>
            <Button type="button" variant="danger" size="sm" loading={busy} onClick={() => void executeUnfollowOrCancel()}>
              {tr('profileV2.cancelRequestConfirm')}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={confirmKind === 'unfollow-private'}
        onClose={() => setConfirmKind(null)}
        title={tr('profileV2.unfollowPrivateTitle').replace('{username}', targetUsername)}
        size="sm"
      >
        <div className={s.modalBody}>
          <p className={s.modalText}>
            {tr('profileV2.unfollowPrivateDesc').replace('{username}', targetUsername)}
          </p>
          <div className={s.modalActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmKind(null)}>
              {tr('profileV2.cancel')}
            </Button>
            <Button type="button" variant="danger" size="sm" loading={busy} onClick={() => void executeUnfollowOrCancel()}>
              {tr('profileV2.unfollow')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
