'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Avatar, Button, Card, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../../components/app-providers';
import { AppShell } from '../../../components/app-shell';
import { useCallPip } from '../../../components/call-pip-provider';
import { formatApiError } from '../../../lib/error-messages';
import { subscribeSharedSocket } from '../../../lib/dm-socket-bus';
import { formatRelativeNotifTime } from '../../../lib/notif-format';
import { socialApi } from '../../../lib/social-api';
import type { FollowRequestItemDto } from '../../../lib/social-types';
import s from '../notifications.module.css';

type LoadState = 'loading' | 'ready' | 'error';

export default function FollowRequestsPage() {
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const { refreshUnreadNotifications } = useCallPip();

  const isGuest = authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS';
  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';

  const [state, setState] = useState<LoadState>('loading');
  const [items, setItems] = useState<FollowRequestItemDto[]>([]);
  const [removingIds, setRemovingIds] = useState<Record<string, boolean>>({});
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const load = useCallback(async (cursor?: string) => {
    if (!isNormal) return;
    if (cursor) setLoadingMore(true);
    else setState('loading');
    setErrorMsg('');
    try {
      const page = await socialApi.followRequestsList(cursor, 20);
      setItems((prev) => (cursor ? [...prev, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
      setState('ready');
    } catch (error) {
      setErrorMsg(formatApiError(error) || tr('notifications.errorLoad'));
      if (!cursor) setState('error');
    } finally {
      setLoadingMore(false);
    }
  }, [isNormal, tr]);

  useEffect(() => {
    if (isNormal) void load();
  }, [isNormal, load]);

  useEffect(() => {
    if (!isNormal) return;
    return subscribeSharedSocket((sock) => {
      if (!sock) return;
      const reloadTop = () => {
        void socialApi.followRequestsList(undefined, 20).then((page) => {
          setItems(page.items);
          setNextCursor(page.nextCursor);
        }).catch(() => undefined);
      };
      const onNew = (payload?: { notification?: { type?: string } }) => {
        if (payload?.notification?.type === 'FOLLOW_REQUEST') reloadTop();
      };
      const onUpdated = (payload?: { pendingFollowRequestsCount?: number }) => {
        if (typeof payload?.pendingFollowRequestsCount === 'number') reloadTop();
      };
      sock.on('notification:new', onNew);
      sock.on('notification:updated', onUpdated);
      return () => {
        sock.off('notification:new', onNew);
        sock.off('notification:updated', onUpdated);
      };
    });
  }, [isNormal]);

  const animateRemove = (reqId: string) => {
    setRemovingIds((prev) => ({ ...prev, [reqId]: true }));
    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== reqId));
      setRemovingIds((prev) => {
        const next = { ...prev };
        delete next[reqId];
        return next;
      });
    }, 220);
  };

  const handleConfirm = async (req: FollowRequestItemDto) => {
    setBusyId(req.id);
    try {
      await socialApi.acceptFollowRequest(req.id);
      addToast('success', tr('notifications.requestConfirmed'));
      animateRemove(req.id);
      void refreshUnreadNotifications();
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (req: FollowRequestItemDto) => {
    setBusyId(req.id);
    try {
      await socialApi.declineFollowRequest(req.id);
      addToast('success', tr('notifications.requestDeleted'));
      animateRemove(req.id);
      void refreshUnreadNotifications();
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell>
      <div className={s.page}>
        {isGuest ? (
          <Card variant="glass" padding={28} className={s.state}>
            <h1>{tr('notifications.followRequestsTitle')}</h1>
            <p>{tr('notifications.guestPrompt')}</p>
            <Link href="/complete-account">
              <Button>{tr('notifications.guestCta')}</Button>
            </Link>
          </Card>
        ) : (
          <>
            <header className={s.header}>
              <div className={s.titleWrap}>
                <Link
                  href="/notifications"
                  className={s.backBtn}
                  aria-label={tr('notifications.backToNotifications')}
                >
                  ←
                </Link>
                <h1>{tr('notifications.followRequestsTitle')}</h1>
              </div>
            </header>

            {state === 'loading' && (
              <div role="status" aria-label="Loading follow requests">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className={s.skeletonRow}>
                    <div className={s.skeletonCircle} />
                    <div className={s.skeletonLine} />
                  </div>
                ))}
              </div>
            )}

            {state === 'error' && (
              <Card variant="flat" padding={24} className={s.state} role="alert">
                <p>{errorMsg}</p>
                <Button type="button" size="sm" onClick={() => void load()}>
                  {tr('notifications.retry')}
                </Button>
              </Card>
            )}

            {state === 'ready' && items.length === 0 && (
              <div className={s.stateBox}>
                <p>{tr('notifications.followRequestsEmpty')}</p>
              </div>
            )}

            {state === 'ready' && items.length > 0 && (
              <ul className={s.list}>
                {items.map((req) => {
                  const isRemoving = removingIds[req.id] === true;
                  const profileSlug = req.username && req.username !== 'user' ? req.username : req.requesterId;
                  const mutualText =
                    req.mutualFollowersCount === 1
                      ? tr('notifications.mutualSingle', { count: 1 })
                      : req.mutualFollowersCount > 1
                        ? tr('notifications.mutualPlural', { count: req.mutualFollowersCount })
                        : req.name;
                  const relTime = formatRelativeNotifTime(req.createdAt);
                  return (
                    <li
                      key={req.id}
                      className={`${s.rowWrap} ${isRemoving ? s.rowRemoving : ''}`}
                      data-testid={`follow-req-${req.id}`}
                    >
                      <Link href={`/u/${profileSlug}`} className={s.avatarLink}>
                        <Avatar
                          size="md"
                          name={req.name || req.username}
                          {...(req.avatarUrl ? { src: req.avatarUrl } : {})}
                        />
                      </Link>
                      <div className={s.body}>
                        <Link href={`/u/${profileSlug}`} className={s.username}>
                          {req.username}
                        </Link>
                        {relTime && <span className={s.timeMuted}>{relTime}</span>}
                        <div className={s.reqSub}>{mutualText}</div>
                      </div>
                      <div className={s.rightSlot}>
                        <Button
                          type="button"
                          size="sm"
                          disabled={busyId === req.id || isRemoving}
                          onClick={() => void handleConfirm(req)}
                        >
                          {tr('notifications.confirm')}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={busyId === req.id || isRemoving}
                          onClick={() => void handleDelete(req)}
                        >
                          {tr('notifications.delete')}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {nextCursor && (
              <div className={s.stateBox}>
                <Button type="button" size="sm" variant="ghost" loading={loadingMore} onClick={() => void load(nextCursor)}>
                  {tr('notifications.loadMore')}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
