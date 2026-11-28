'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { useCallPip } from '../../components/call-pip-provider';
import { formatApiError, isOfflineError, shortUserId } from '../../lib/error-messages';
import { socialApi, type NotificationRecord } from '../../lib/social-api';
import styles from './notifications.module.css';

type LoadState = 'loading' | 'ready' | 'empty' | 'error' | 'offline';

export default function NotificationsPage() {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const { refreshUnreadNotifications } = useCallPip();
  const [state, setState] = useState<LoadState>('loading');
  const [items, setItems] = useState<NotificationRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const load = async () => {
    setState('loading');
    setErrorMsg('');
    try {
      const page = await socialApi.notifications();
      setItems(page.items);
      setState(page.items.length ? 'ready' : 'empty');
      void refreshUnreadNotifications();
    } catch (error) {
      setState(isOfflineError(error) ? 'offline' : 'error');
      setErrorMsg(formatApiError(error));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const markRead = async (id: string) => {
    try {
      await socialApi.markNotificationRead(id);
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, readAt: new Date().toISOString() } : item)));
      void refreshUnreadNotifications();
      addToast('success', 'Marked as read.');
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  return (
    <AppShell>
      <div className={styles.head}>
        <h1>{tr('nav.notifications')}</h1>
        <Button type="button" variant="secondary" size="sm" onClick={() => void load()} disabled={state === 'loading'}>
          {tr('feed.refresh')}
        </Button>
      </div>

      {state === 'loading' && (
        <Card variant="flat" padding={28} className={styles.state} role="status">
          <Spinner size="md" />
          <p>Loading notifications…</p>
        </Card>
      )}

      {(state === 'error' || state === 'offline') && (
        <Card variant="flat" padding={28} className={styles.state} role="alert">
          <p>{state === 'offline' ? tr('feed.offline') : errorMsg}</p>
          <Button type="button" onClick={() => void load()}>Try again</Button>
        </Card>
      )}

      {state === 'empty' && (
        <Card variant="flat" padding={28} className={styles.state}>
          <p>You are all caught up. No notifications yet.</p>
        </Card>
      )}

      {state === 'ready' && (
        <ul className={styles.list}>
          {items.map((item) => {
            const meta = item.metadata;
            const isCall = item.type === 'CALL';
            const callerName = meta?.callerName || meta?.callerUsername || shortUserId(item.actorId);
            const isVideo = meta?.mode === 'VIDEO';
            const callSummary = isCall
              ? meta?.status === 'RINGING'
                ? tr('calls.callNotificationIncoming', { name: callerName })
                : meta?.status === 'MISSED' || meta?.status === 'CANCELED'
                  ? tr(isVideo ? 'calls.callNotificationMissedVideo' : 'calls.callNotificationMissedVoice', { name: callerName })
                  : tr('calls.callNotificationAnswered', { name: callerName })
              : null;
            return (
              <li key={item.id}>
                <Card variant={item.readAt ? 'flat' : 'glass'} padding={16} className={styles.row}>
                  <div className={styles.meta}>
                    <div className={styles.titleRow}>
                      <Badge variant={item.readAt ? 'default' : meta?.status === 'MISSED' ? 'error' : 'accent'}>{item.type}</Badge>
                      {item.count > 1 && <Badge variant="warning">×{item.count}</Badge>}
                      {!item.readAt && <Badge variant="success" dot />}
                    </div>
                    <span>
                      {isCall ? (
                        <>
                          {callSummary}
                          {(meta?.conversationId || item.conversationId) ? (
                            <> · <Link href={`/messages/${meta?.conversationId || item.conversationId}`} className={styles.link}>{tr('calls.openChat')}</Link></>
                          ) : (
                            <> · <Link href="/calls" className={styles.link}>{tr('calls.historyTitle')}</Link></>
                          )}
                        </>
                      ) : (
                        <>
                          From <Link href={`/u/${item.actorId}`} className={styles.link}>{shortUserId(item.actorId)}</Link>
                          {item.conversationId && (
                            <> · <Link href={`/messages/${item.conversationId}`} className={styles.link}>Open conversation</Link></>
                          )}
                        </>
                      )}
                    </span>
                    <small className={styles.sub}>{new Date(item.latestEventAt).toLocaleString()}</small>
                  </div>

                  {!item.readAt && (
                    <Button type="button" size="sm" variant="secondary" onClick={() => void markRead(item.id)}>
                      Mark as read
                    </Button>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
