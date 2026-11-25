'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Input, Spinner, Tabs, useToast } from '@genx/ui-kit';
import { useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { formatApiError, isOfflineError, shortUserId } from '../../lib/error-messages';
import {
  socialApi,
  type ConversationSummary,
  type MessageRequestRecord,
  type StarredMessageRecord,
} from '../../lib/social-api';
import styles from './messages.module.css';

type LoadState = 'loading' | 'ready' | 'error' | 'offline';

export default function MessagesInboxPage() {
  const router = useRouter();
  const { tr } = useLocale();
  const { addToast } = useToast();

  const [state, setState] = useState<LoadState>('loading');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [requests, setRequests] = useState<MessageRequestRecord[]>([]);
  const [starred, setStarred] = useState<StarredMessageRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [targetUserId, setTargetUserId] = useState('');
  const [requestBody, setRequestBody] = useState('');
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setState('loading');
    setErrorMsg('');
    try {
      const [convPage, reqPage, starPage] = await Promise.all([
        socialApi.conversations(undefined, 20, includeArchived),
        socialApi.messageRequests().catch(() => ({ items: [] as MessageRequestRecord[] })),
        socialApi.starredMessages().catch(() => ({ items: [] as StarredMessageRecord[] })),
      ]);
      setConversations(convPage.items);
      setRequests(reqPage.items);
      setStarred(starPage.items);
      setState('ready');
    } catch (error) {
      setState(isOfflineError(error) ? 'offline' : 'error');
      setErrorMsg(formatApiError(error));
    }
  };

  useEffect(() => {
    void load();
  }, [includeArchived]);

  const startConversation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = targetUserId.trim();
    if (!target) return;
    setCreating(true);
    try {
      if (requestBody.trim()) {
        await socialApi.createMessageRequest(target, requestBody.trim());
        setTargetUserId('');
        setRequestBody('');
        addToast('success', 'Message request sent.');
      } else {
        const me = await socialApi.myProfile();
        const created = await socialApi.createConversation([me.userId, target]);
        router.push(`/messages/${created.id}`);
      }
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setCreating(false);
    }
  };

  const respondRequest = async (requestId: string, action: 'ACCEPT' | 'DECLINE') => {
    try {
      const updated = await socialApi.respondMessageRequest(requestId, action);
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      addToast('success', action === 'ACCEPT' ? 'Message request accepted.' : 'Message request declined.');
      if (action === 'ACCEPT') router.push(`/messages/${updated.conversationId}`);
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const unstar = async (messageId: string) => {
    try {
      await socialApi.starMessage(messageId, false);
      setStarred((prev) => prev.filter((item) => item.id !== messageId));
      addToast('info', 'Removed from starred.');
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  return (
    <AppShell>
      <div className={styles.head}>
        <h1>{tr('messages.title')}</h1>
        <Button type="button" variant="secondary" size="sm" onClick={() => void load()} disabled={state === 'loading'}>
          {tr('feed.refresh')}
        </Button>
      </div>

      {state === 'loading' && (
        <Card variant="flat" padding={28} className={styles.state} role="status">
          <Spinner size="md" />
          <p>Loading inbox…</p>
        </Card>
      )}

      {(state === 'error' || state === 'offline') && (
        <Card variant="flat" padding={28} className={styles.state} role="alert">
          <p>{state === 'offline' ? tr('feed.offline') : errorMsg}</p>
          <Button type="button" onClick={() => void load()}>Try again</Button>
        </Card>
      )}

      {state === 'ready' && (
        <>
          <Card variant="glass" padding={18} className={styles.newChatCard}>
            <form onSubmit={startConversation} className={styles.newChatForm}>
              <Input label={tr('messages.newChat')} value={targetUserId} onChange={(e) => setTargetUserId(e.target.value)} placeholder="Recipient User UUID" required />
              <Input label="Intro message (optional — sends a message request)" value={requestBody} onChange={(e) => setRequestBody(e.target.value)} placeholder="Say hello…" />
              <Button type="submit" size="sm" loading={creating}>{requestBody.trim() ? 'Send request' : 'Open chat'}</Button>
            </form>
          </Card>

          <Tabs
            items={[
              {
                key: 'chats',
                label: `Chats (${conversations.length})`,
                content: (
                  <div>
                    <div className={styles.toolbar}>
                      <label className={styles.checkLabel}>
                        <input type="checkbox" checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} />
                        <span>Show archived</span>
                      </label>
                    </div>
                    {conversations.length === 0 ? (
                      <Card variant="flat" padding={24} className={styles.state}><p>No conversations yet.</p></Card>
                    ) : (
                      <ul className={styles.list}>
                        {conversations.map((conv) => (
                          <li key={conv.id}>
                            <Card variant="flat" padding={14} className={styles.row}>
                              <div className={styles.meta}>
                                <div className={styles.titleRow}>
                                  <Link href={`/messages/${conv.id}`} className={styles.convLink}>
                                    {conv.memberIds.map(shortUserId).join(', ')}
                                  </Link>
                                  {conv.mutedAt && <Badge variant="default">Muted</Badge>}
                                  {conv.archivedAt && <Badge variant="warning">Archived</Badge>}
                                </div>
                                <p className={styles.preview}>
                                  {conv.lastMessage?.body || (conv.lastMessage?.attachmentType ? `[${conv.lastMessage.attachmentType}]` : 'No messages yet')}
                                </p>
                              </div>
                              <Link href={`/messages/${conv.id}`} className={styles.convLink}>Open →</Link>
                            </Card>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ),
              },
              {
                key: 'requests',
                label: `${tr('messages.requests')} (${requests.length})`,
                content: requests.length === 0 ? (
                  <Card variant="flat" padding={24} className={styles.state}><p>No pending message requests.</p></Card>
                ) : (
                  <ul className={styles.list}>
                    {requests.map((req) => (
                      <li key={req.id}>
                        <Card variant="flat" padding={14} className={styles.row}>
                          <div className={styles.meta}>
                            <div className={styles.titleRow}>
                              <Link href={`/u/${req.requesterId}`} className={styles.convLink}>{shortUserId(req.requesterId)}</Link>
                              <Badge variant="accent">{req.status}</Badge>
                            </div>
                            <small className={styles.sub}>{new Date(req.createdAt).toLocaleString()}</small>
                          </div>
                          <div className={styles.actions}>
                            <Button type="button" size="sm" onClick={() => void respondRequest(req.id, 'ACCEPT')}>Accept</Button>
                            <Button type="button" size="sm" variant="ghost" onClick={() => void respondRequest(req.id, 'DECLINE')}>Decline</Button>
                          </div>
                        </Card>
                      </li>
                    ))}
                  </ul>
                ),
              },
              {
                key: 'starred',
                label: `Starred (${starred.length})`,
                content: starred.length === 0 ? (
                  <Card variant="flat" padding={24} className={styles.state}><p>No starred messages yet.</p></Card>
                ) : (
                  <ul className={styles.list}>
                    {starred.map((msg) => (
                      <li key={msg.id}>
                        <Card variant="flat" padding={14} className={styles.row}>
                          <div className={styles.meta}>
                            <p className={styles.preview}>{msg.body || `[${msg.attachmentType || 'Attachment'}]`}</p>
                            <small className={styles.sub}>
                              <Link href={`/messages/${msg.conversationId}`} className={styles.convLink}>Jump to chat</Link> · Starred {new Date(msg.starredAt).toLocaleString()}
                            </small>
                          </div>
                          <Button type="button" size="sm" variant="secondary" onClick={() => void unstar(msg.id)}>Unstar</Button>
                        </Card>
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        </>
      )}
    </AppShell>
  );
}
