'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Modal, Spinner, useToast } from '@genx/ui-kit';
import { useLocale } from '../../../components/app-providers';
import { AppShell } from '../../../components/app-shell';
import { MessageItem } from '../../../components/message-item';
import { formatApiError, isOfflineError, shortUserId } from '../../../lib/error-messages';
import {
  socialApi,
  type ConversationMessageRecord,
  type ConversationSummary,
  type LinkPreviewMetadata,
  type MessageAttachmentType,
  type PresenceRecord,
} from '../../../lib/social-api';
import styles from './thread.module.css';

type LoadState = 'loading' | 'ready' | 'error' | 'offline';

export default function ConversationThreadPage() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = params?.conversationId ?? '';
  const { tr } = useLocale();
  const { addToast } = useToast();

  const [state, setState] = useState<LoadState>('loading');
  const [myUserId, setMyUserId] = useState('');
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [currentConv, setCurrentConv] = useState<ConversationSummary | null>(null);
  const [messages, setMessages] = useState<ConversationMessageRecord[]>([]);
  const [presences, setPresences] = useState<PresenceRecord[]>([]);
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<ConversationMessageRecord | null>(null);
  const [attachType, setAttachType] = useState<MessageAttachmentType>('AUDIO_VOICE');
  const [attachFile, setAttachFile] = useState<File | null>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkMeta, setLinkMeta] = useState<LinkPreviewMetadata | null>(null);
  const [forwardMsg, setForwardMsg] = useState<ConversationMessageRecord | null>(null);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const load = async () => {
    if (!conversationId) return;
    setState('loading');
    setErrorMsg('');
    try {
      const [me, convPage, msgPage] = await Promise.all([
        socialApi.myProfile().catch(() => null),
        socialApi.conversations(undefined, 50, true),
        socialApi.conversationMessages(conversationId, undefined, 50),
      ]);
      const uid = me?.userId ?? '';
      setMyUserId(uid);
      setConversations(convPage.items);
      const active = convPage.items.find((c) => c.id === conversationId) ?? null;
      setCurrentConv(active);
      setMessages(msgPage.items);
      const others = active ? active.memberIds.filter((id) => id !== uid) : [];
      if (others.length > 0) {
        const p = await socialApi.queryPresence(others).catch(() => ({ items: [] as PresenceRecord[] }));
        setPresences(p.items);
      }
      void socialApi.updatePresence('ONLINE').catch(() => undefined);
      setState('ready');
    } catch (error) {
      setState(isOfflineError(error) ? 'offline' : 'error');
      setErrorMsg(formatApiError(error));
    }
  };

  useEffect(() => {
    void load();
  }, [conversationId]);

  const runAction = async (fn: () => Promise<unknown>, toastMsg?: string) => {
    try {
      await fn();
      if (toastMsg) addToast('info', toastMsg);
      await load();
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim() && !attachFile) return;
    setSending(true);
    try {
      const attachmentMediaId = attachFile ? (await socialApi.uploadMedia(attachFile)).mediaId : undefined;
      await socialApi.sendMessage({
        conversationId,
        ...(body.trim() ? { body: body.trim() } : {}),
        ...(replyTo ? { replyToMessageId: replyTo.id } : {}),
        ...(attachmentMediaId ? { attachmentMediaId, attachmentType: attachType } : {}),
        ...(linkUrl.trim() ? { linkPreviewUrl: linkUrl.trim() } : {}),
      });
      setBody('');
      setReplyTo(null);
      setAttachFile(null);
      setLinkUrl('');
      setLinkMeta(null);
      await load();
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setSending(false);
    }
  };

  const fetchPreview = async () => {
    if (!linkUrl.trim()) return;
    try {
      setLinkMeta(await socialApi.linkPreview(linkUrl.trim()));
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  return (
    <AppShell>
      <div className={styles.thread}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <Link href="/messages" className={styles.link}>← Inbox</Link>
            <h1>Thread</h1>
            {presences.map((p) => (
              <Badge key={p.userId} variant={p.status === 'ONLINE' ? 'success' : 'default'}>
                {shortUserId(p.userId)}: {p.status}
              </Badge>
            ))}
          </div>
          {currentConv && (
            <div className={styles.headerActions}>
              <Button type="button" size="sm" variant="secondary" onClick={() => void runAction(() => socialApi.muteConversation(conversationId, !currentConv.mutedAt), currentConv.mutedAt ? 'Conversation unmuted.' : 'Conversation muted.')}>
                {currentConv.mutedAt ? 'Unmute' : 'Mute'}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => void runAction(() => socialApi.archiveConversation(conversationId, !currentConv.archivedAt), currentConv.archivedAt ? 'Conversation unarchived.' : 'Conversation archived.')}>
                {currentConv.archivedAt ? 'Unarchive' : 'Archive'}
              </Button>
            </div>
          )}
        </div>

        {state === 'loading' && (
          <Card variant="flat" padding={28} className={styles.state} role="status"><Spinner size="md" /><p>Loading messages…</p></Card>
        )}

        {(state === 'error' || state === 'offline') && (
          <Card variant="flat" padding={28} className={styles.state} role="alert">
            <p>{state === 'offline' ? tr('feed.offline') : errorMsg}</p>
            <Button type="button" onClick={() => void load()}>Try again</Button>
          </Card>
        )}

        {state === 'ready' && (
          <>
            <div className={styles.messagesList}>
              {messages.length === 0 ? (
                <Card variant="flat" padding={24} className={styles.state}><p>No messages yet. Say hello below.</p></Card>
              ) : (
                messages.map((msg) => (
                  <MessageItem
                    key={msg.id}
                    message={msg}
                    isOwn={Boolean(myUserId && msg.senderId === myUserId)}
                    onReply={setReplyTo}
                    onEdit={(id, nextBody) => runAction(() => socialApi.editMessage(id, nextBody))}
                    onUnsend={(id) => runAction(() => socialApi.unsendMessage(id))}
                    onReact={(id, emoji, active) => runAction(() => (active ? socialApi.removeReaction(id, emoji) : socialApi.reactMessage(id, emoji)))}
                    onPin={(id, pinned) => runAction(() => socialApi.pinMessage(id, pinned))}
                    onStar={(id, starred) => runAction(() => socialApi.starMessage(id, starred))}
                    onForward={setForwardMsg}
                  />
                ))
              )}
            </div>

            <Card variant="glass" padding={16}>
              <form onSubmit={send} className={styles.composer}>
                {replyTo && (
                  <div className={styles.previewRow}>
                    <small>Replying to {shortUserId(replyTo.senderId)}</small>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setReplyTo(null)}>Cancel</Button>
                  </div>
                )}
                <div className={styles.sendRow}>
                  <input aria-label="Message body" className={`${styles.input} ${styles.grow}`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} placeholder={tr('messages.placeholder')} />
                  <Button type="submit" loading={sending}>{tr('messages.send')}</Button>
                </div>
                <div className={styles.attachRow}>
                  <select aria-label="Attachment type" className={styles.select} value={attachType} onChange={(e) => setAttachType(e.target.value as MessageAttachmentType)}>
                    <option value="AUDIO_VOICE">Voice note</option>
                    <option value="IMAGE">Image</option>
                    <option value="VIDEO">Video</option>
                    <option value="FILE">File</option>
                  </select>
                  <input aria-label="Attach media file" type="file" onChange={(e: ChangeEvent<HTMLInputElement>) => setAttachFile(e.target.files?.[0] ?? null)} />
                </div>
                <div className={styles.previewRow}>
                  <input aria-label="Link preview URL" className={`${styles.input} ${styles.grow}`} value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://example.com (optional link preview)" />
                  <Button type="button" size="sm" variant="secondary" onClick={() => void fetchPreview()}>Preview link</Button>
                </div>
                {linkMeta && (
                  <div className={styles.linkCard}>
                    <strong>{linkMeta.title || linkMeta.url}</strong>
                    {linkMeta.description && <small>{linkMeta.description}</small>}
                  </div>
                )}
              </form>
            </Card>
          </>
        )}
      </div>

      <Modal open={Boolean(forwardMsg)} onClose={() => setForwardMsg(null)} title="Forward message">
        <div className={styles.forwardList}>
          {conversations.filter((c) => c.id !== conversationId).map((conv) => (
            <Button
              key={conv.id}
              type="button"
              variant="secondary"
              fullWidth
              onClick={() => {
                if (!forwardMsg) return;
                void socialApi.forwardMessage(forwardMsg.id, conv.id).then(() => {
                  addToast('success', 'Message forwarded.');
                  setForwardMsg(null);
                }).catch((err: unknown) => addToast('error', formatApiError(err)));
              }}
            >
              Forward to {conv.memberIds.map(shortUserId).join(', ')}
            </Button>
          ))}
        </div>
      </Modal>
    </AppShell>
  );
}
