'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Button, Card, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { useCallPip } from '../../components/call-pip-provider';
import { NotificationRow } from '../../components/notification-row';
import type { FollowUiState } from '../../components/follow-button';
import { subscribeSharedSocket } from '../../lib/dm-socket-bus';
import { formatApiError } from '../../lib/error-messages';
import { groupNotificationsBySection } from '../../lib/notif-format';
import { socialApi } from '../../lib/social-api';
import type { FollowRequestItemDto, NotificationViewDto } from '../../lib/social-types';
import s from './notifications.module.css';

type LoadState = 'loading' | 'ready' | 'error';

export default function NotificationsPage() {
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const { refreshUnreadNotifications, clearUnreadNotifications, decrementUnreadNotifications, startDmCall } = useCallPip();

  const isGuest = authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS';
  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';

  const [state, setState] = useState<LoadState>('loading');
  const [items, setItems] = useState<NotificationViewDto[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [requestPreview, setRequestPreview] = useState<FollowRequestItemDto[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [busyReqId, setBusyReqId] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const reloadRequestPreview = useCallback(() => {
    void socialApi
      .followRequestsList(undefined, 3)
      .then((reqs) => setRequestPreview(reqs.items.slice(0, 3)))
      .catch(() => undefined);
  }, []);

  const loadInitial = useCallback(async () => {
    if (!isNormal) return;
    setState('loading');
    setErrorMsg('');
    try {
      const [page, reqs, reqSummary] = await Promise.all([
        socialApi.notifications(undefined, 20),
        socialApi.followRequestsList(undefined, 3).catch(() => ({ items: [] as FollowRequestItemDto[] })),
        socialApi.followRequestsCount().catch(() => null),
      ]);
      setItems(page.items);
      setNextCursor(page.nextCursor);
      setPendingCount(reqSummary?.count ?? page.pendingFollowRequestsCount ?? reqs.items.length);
      if (reqSummary) setIsPrivateAccount(reqSummary.isPrivate);
      setRequestPreview(reqs.items.slice(0, 3));
      setState('ready');
      void refreshUnreadNotifications();
    } catch (error) {
      setErrorMsg(formatApiError(error) || tr('notifications.errorLoad'));
      setState('error');
    }
  }, [isNormal, refreshUnreadNotifications, tr]);

  useEffect(() => {
    if (isNormal) void loadInitial();
  }, [isNormal, loadInitial]);

  useEffect(() => {
    if (!isNormal) return;
    return subscribeSharedSocket((sock) => {
      if (!sock) return;
      const onNew = (payload: { notification?: NotificationViewDto; pendingFollowRequestsCount?: number }) => {
        if (!payload?.notification) return;
        const incoming = payload.notification;
        setItems((prev) => [incoming, ...prev.filter((i) => i.id !== incoming.id)]);
        if (typeof payload.pendingFollowRequestsCount === 'number') {
          setPendingCount(payload.pendingFollowRequestsCount);
          if (incoming.type === 'FOLLOW_REQUEST') reloadRequestPreview();
        } else if (incoming.type === 'FOLLOW_REQUEST') {
          setPendingCount((c) => c + 1);
          reloadRequestPreview();
        }
      };
      const onUpdated = (payload: {
        notification?: NotificationViewDto;
        deletedId?: string;
        readIds?: string[];
        readAll?: boolean;
        pendingFollowRequestsCount?: number;
      }) => {
        if (typeof payload?.pendingFollowRequestsCount === 'number') {
          setPendingCount(payload.pendingFollowRequestsCount);
          reloadRequestPreview();
        }
        if (payload?.readAll) {
          const nowIso = new Date().toISOString();
          setItems((prev) => prev.map((i) => ({ ...i, isRead: true, readAt: i.readAt ?? nowIso })));
        }
        if (payload?.readIds?.length) {
          const set = new Set(payload.readIds);
          const nowIso = new Date().toISOString();
          setItems((prev) => prev.map((i) => (set.has(i.id) ? { ...i, isRead: true, readAt: i.readAt ?? nowIso } : i)));
        }
        if (payload?.deletedId) {
          setItems((prev) => prev.filter((i) => i.id !== payload.deletedId));
        }
        if (payload?.notification) {
          const updated = payload.notification;
          setItems((prev) => {
            const exists = prev.some((i) => i.id === updated.id);
            if (!exists) return [updated, ...prev];
            return prev.map((i) => (i.id === updated.id ? updated : i));
          });
        }
      };
      sock.on('notification:new', onNew);
      sock.on('notification:updated', onUpdated);
      return () => {
        sock.off('notification:new', onNew);
        sock.off('notification:updated', onUpdated);
      };
    });
  }, [isNormal, reloadRequestPreview]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await socialApi.notifications(nextCursor, 20);
      setItems((prev) => {
        const ids = new Set(prev.map((i) => i.id));
        return [...prev, ...page.items.filter((i) => !ids.has(i.id))];
      });
      setNextCursor(page.nextCursor);
    } catch {
      // Keep loaded rows usable on scroll fetch failure
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !nextCursor || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: '160px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [nextCursor, loadMore]);

  const markRead = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    let decremented = false;
    setItems((prev) => prev.map((item) => {
      if (item.id === id && !item.isRead) {
        decremented = true;
        return { ...item, isRead: true, readAt: item.readAt ?? nowIso };
      }
      return item;
    }));
    if (decremented) decrementUnreadNotifications();
    void socialApi
      .markNotificationReadById(id)
      .then(() => { void refreshUnreadNotifications(); })
      .catch(() => undefined);
  }, [decrementUnreadNotifications, refreshUnreadNotifications]);

  const markAllRead = async () => {
    const nowIso = new Date().toISOString();
    clearUnreadNotifications();
    setItems((prev) => prev.map((item) => ({ ...item, isRead: true, readAt: item.readAt ?? nowIso })));
    try {
      await socialApi.markAllNotificationsRead();
      void refreshUnreadNotifications(0);
      addToast('success', tr('notifications.markedAllRead'));
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const deleteRow = useCallback((id: string) => {
    let wasUnread = false;
    setItems((prev) => prev.filter((item) => {
      if (item.id === id && !item.isRead) wasUnread = true;
      return item.id !== id;
    }));
    if (wasUnread) decrementUnreadNotifications();
    void socialApi
      .deleteNotification(id)
      .then(() => { void refreshUnreadNotifications(); })
      .catch((error) => {
        addToast('error', formatApiError(error));
        void loadInitial();
      });
  }, [addToast, decrementUnreadNotifications, loadInitial, refreshUnreadNotifications]);

  const handleFollowStateChange = useCallback((actorId: string, nextState: FollowUiState) => {
    setItems((prev) => prev.map((r) => (r.actor.id === actorId ? { ...r, followState: nextState } : r)));
  }, []);

  const confirmRequest = useCallback(async (item: NotificationViewDto) => {
    const key = item.followRequestId ?? item.id;
    setBusyReqId(key);
    try {
      if (item.followRequestId) await socialApi.acceptFollowRequest(item.followRequestId);
      else await socialApi.respondFollowRequest(item.actor.id, 'ACCEPT');
      setItems((prev) =>
        prev.map((r) =>
          r.id === item.id ? { ...r, type: 'FOLLOW', followsMe: true, isRead: true, readAt: new Date().toISOString() } : r,
        ),
      );
      setPendingCount((c) => Math.max(0, c - 1));
      setRequestPreview((prev) => prev.filter((r) => r.requesterId !== item.actor.id));
      addToast('success', tr('notifications.requestConfirmed'));
      void refreshUnreadNotifications();
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusyReqId(null);
    }
  }, [addToast, refreshUnreadNotifications, tr]);

  const declineRequest = useCallback(async (item: NotificationViewDto) => {
    const key = item.followRequestId ?? item.id;
    setBusyReqId(key);
    try {
      if (item.followRequestId) await socialApi.declineFollowRequest(item.followRequestId);
      else await socialApi.respondFollowRequest(item.actor.id, 'DECLINE');
      setItems((prev) => prev.filter((r) => r.id !== item.id));
      setPendingCount((c) => Math.max(0, c - 1));
      setRequestPreview((prev) => prev.filter((r) => r.requesterId !== item.actor.id));
      addToast('info', tr('notifications.requestDeleted'));
      void refreshUnreadNotifications();
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusyReqId(null);
    }
  }, [addToast, refreshUnreadNotifications, tr]);

  const callBack = useCallback(async (item: NotificationViewDto) => {
    try {
      let conversationId = item.target?.conversationId ?? null;
      if (!conversationId) {
        const conv = await socialApi.createConversation(user?.id ? [user.id, item.actor.id] : [item.actor.id]);
        conversationId = conv.id;
      }
      const mode = item.target?.mode === 'VIDEO' || item.metadata?.mode === 'VIDEO' ? 'video' : 'audio';
      await startDmCall({
        calleeId: item.actor.id,
        conversationId,
        type: mode,
        peer: {
          id: item.actor.id,
          username: item.actor.username,
          name: item.actor.name,
          avatarUrl: item.actor.avatarUrl,
        },
      });
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  }, [addToast, startDmCall, user?.id]);

  const hasUnread = items.some((i) => !i.isRead);
  const sections = useMemo(() => groupNotificationsBySection(items), [items]);

  return (
    <AppShell>
      <div className={s.page}>
        {isGuest ? (
          <Card variant="glass" padding={28} className={s.state}>
            <h1>{tr('notifications.guestTitle')}</h1>
            <p>{tr('notifications.guestPrompt')}</p>
            <Link href="/complete-account">
              <Button>{tr('notifications.guestCta')}</Button>
            </Link>
          </Card>
        ) : (
          <>
            <header className={s.header}>
              <div className={s.titleWrap}>
                <h1>{tr('notifications.title')}</h1>
              </div>
              <button
                type="button"
                className={s.markAllBtn}
                disabled={!hasUnread || state !== 'ready'}
                onClick={() => void markAllRead()}
              >
                {tr('notifications.markAllRead')}
              </button>
            </header>

            {(isPrivateAccount || pendingCount > 0) && (
              <Link href="/notifications/requests" className={s.requestsBanner}>
                <div className={s.requestsIconCircle} aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" />
                    <line x1="22" y1="11" x2="16" y2="11" />
                  </svg>
                </div>
                <div className={s.requestsInfo}>
                  <span className={s.requestsTitle}>{tr('notifications.followRequestsRow')}</span>
                  <span className={s.requestsSub}>{tr('notifications.followRequestsSubtitle')}</span>
                </div>
                <div className={s.requestsRight}>
                  {requestPreview.length > 0 && (
                    <div className={s.avatarStack} aria-hidden="true">
                      {requestPreview.slice(0, 3).map((req) => (
                        <Avatar
                          key={req.id}
                          size="sm"
                          name={req.name || req.username}
                          {...(req.avatarUrl ? { src: req.avatarUrl } : {})}
                        />
                      ))}
                    </div>
                  )}
                  {pendingCount > 0 && <span className={s.countPill}>{pendingCount}</span>}
                  <span className={s.chevron} aria-hidden="true">›</span>
                </div>
              </Link>
            )}

            {state === 'loading' && (
              <div role="status" aria-label="Loading notifications">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div key={idx} className={s.skeletonRow}>
                    <div className={s.skeletonCircle} />
                    <div className={s.skeletonLine} />
                  </div>
                ))}
              </div>
            )}

            {state === 'error' && (
              <Card variant="flat" padding={24} className={s.state} role="alert">
                <p>{errorMsg || tr('notifications.errorLoad')}</p>
                <Button type="button" size="sm" onClick={() => void loadInitial()}>
                  {tr('notifications.retry')}
                </Button>
              </Card>
            )}

            {state === 'ready' && items.length === 0 && (
              <div className={s.stateBox}>
                <p>{tr('notifications.empty')}</p>
              </div>
            )}

            {state === 'ready' &&
              sections.map((group) => (
                <section key={group.section} aria-label={tr(`notifications.${group.section}`)}>
                  <h2 className={s.sectionHeader}>{tr(`notifications.${group.section}`)}</h2>
                  <ul className={s.list}>
                    {group.items.map((item) => (
                      <NotificationRow
                        key={item.id}
                        item={item}
                        busyReqId={busyReqId}
                        onMarkRead={markRead}
                        onDelete={deleteRow}
                        onFollowStateChange={handleFollowStateChange}
                        onConfirmRequest={(row) => void confirmRequest(row)}
                        onDeclineRequest={(row) => void declineRequest(row)}
                        onCallBack={(row) => void callBack(row)}
                      />
                    ))}
                  </ul>
                </section>
              ))}

            {nextCursor && (
              <div ref={sentinelRef} className={s.stateBox}>
                <Button type="button" size="sm" variant="ghost" loading={loadingMore} onClick={() => void loadMore()}>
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
