'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Avatar, Button, Card, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../../components/app-providers';
import { AppShell } from '../../../components/app-shell';
import { useCallPip } from '../../../components/call-pip-provider';
import { formatApiError } from '../../../lib/error-messages';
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
  const [acceptedIds, setAcceptedIds] = useState<Record<string, boolean>>({});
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

  const handleConfirm = async (req: FollowRequestItemDto) => {
    setBusyId(req.id);
    setAcceptedIds((prev) => ({ ...prev, [req.id]: true }));
    try {
      await socialApi.acceptFollowRequest(req.id);
      void refreshUnreadNotifications();
    } catch (error) {
      setAcceptedIds((prev) => {
        const next = { ...prev };
        delete next[req.id];
        return next;
      });
      addToast('error', formatApiError(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (req: FollowRequestItemDto) => {
    const previous = items;
    setBusyId(req.id);
    setItems((prev) => prev.filter((item) => item.id !== req.id));
    try {
      await socialApi.declineFollowRequest(req.id);
      void refreshUnreadNotifications();
    } catch (error) {
      setItems(previous);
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
                  const isAccepted = acceptedIds[req.id] === true;
                  const mutualText =
                    req.mutualFollowersCount === 1
                      ? tr('notifications.mutualSingle', { count: 1 })
                      : req.mutualFollowersCount > 1
                        ? tr('notifications.mutualPlural', { count: req.mutualFollowersCount })
                        : req.name;
                  return (
                    <li key={req.id} className={s.rowWrap} data-testid={`follow-req-${req.id}`}>
                      <Link href={`/u/${req.requesterId}`} className={s.avatarLink}>
                        <Avatar
                          size="md"
                          name={req.name || req.username}
                          {...(req.avatarUrl ? { src: req.avatarUrl } : {})}
                        />
                      </Link>
                      <div className={s.body}>
                        <Link href={`/u/${req.requesterId}`} className={s.username}>
                          {req.username}
                        </Link>
                        <div className={s.reqSub}>{mutualText}</div>
                      </div>
                      <div className={s.rightSlot}>
                        {isAccepted ? (
                          <Button type="button" size="sm" variant="secondary" disabled>
                            {tr('notifications.following')}
                          </Button>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              disabled={busyId === req.id}
                              onClick={() => void handleConfirm(req)}
                            >
                              {tr('notifications.confirm')}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={busyId === req.id}
                              onClick={() => void handleDelete(req)}
                            >
                              {tr('notifications.delete')}
                            </Button>
                          </>
                        )}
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
