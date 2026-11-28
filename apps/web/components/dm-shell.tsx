'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, useToast } from '@genx/ui-kit';
import type { DmConversationDetail, DmConversationListItem, DmFolder, DmMessageView, DmPeerSummary } from '../lib/dm-types';
import { socialApi, type CallSessionRecord } from '../lib/social-api';
import { useDmSocket } from '../lib/use-dm-socket';
import { useAuth, useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { DmCallModal } from './dm-call-modal';
import type { ComposedDmPayload } from './dm-composer';
import { DmInbox } from './dm-inbox';
import { DmNewMessageModal, type SelectedDmUser } from './dm-new-message-modal';
import { DmThread } from './dm-thread';
import s from './dm-shell.module.css';

export function DmShell({
  initialFolder,
  conversationId,
  draftTarget = null,
}: {
  initialFolder: DmFolder;
  conversationId: string | null;
  draftTarget?: { id: string; username?: string; name?: string } | null;
}) {
  const router = useRouter();
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();

  const isGuest = authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS';
  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';
  const myUserId = user?.id ?? '';

  const [folder, setFolder] = useState<DmFolder>(initialFolder);
  const [conversations, setConversations] = useState<DmConversationListItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [unreadRequestsCount, setUnreadRequestsCount] = useState(0);
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [loadingMoreInbox, setLoadingMoreInbox] = useState(false);

  const [activeDetail, setActiveDetail] = useState<DmConversationDetail | null>(null);
  const [messages, setMessages] = useState<DmMessageView[]>([]);
  const [olderCursor, setOlderCursor] = useState<string | undefined>(undefined);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [draftPeer, setDraftPeer] = useState<DmPeerSummary | null>(null);
  const [typingMap, setTypingMap] = useState<Record<string, boolean>>({});
  const [incomingCall, setIncomingCall] = useState<CallSessionRecord | null>(null);

  const typingTimersRef = useRef<Record<string, number>>({});
  const realConversationId = conversationId && conversationId !== 'new' ? conversationId : null;

  const loadFolder = useCallback(async (targetFolder: DmFolder, cursor?: string) => {
    if (!isNormal) return;
    if (cursor) setLoadingMoreInbox(true);
    else setLoadingInbox(true);
    try {
      const page = await socialApi.dmConversations(targetFolder, cursor, 20);
      setUnreadRequestsCount(page.unreadRequestsCount);
      setNextCursor(page.nextCursor);
      setConversations((prev) => {
        if (!cursor) return page.items;
        const map = new Map(prev.map((c) => [c.id, c]));
        for (const item of page.items) map.set(item.id, item);
        return Array.from(map.values());
      });
    } catch {
      if (!cursor) setConversations([]);
    } finally {
      setLoadingInbox(false);
      setLoadingMoreInbox(false);
    }
  }, [isNormal]);

  useEffect(() => {
    setFolder(initialFolder);
  }, [initialFolder]);

  useEffect(() => {
    if (isNormal) void loadFolder(folder);
  }, [isNormal, folder, loadFolder]);

  useEffect(() => {
    if (!isNormal || !realConversationId) {
      setActiveDetail(null);
      setMessages([]);
      setOlderCursor(undefined);
      return;
    }
    let cancelled = false;
    setLoadingMessages(true);
    const loadActive = async () => {
      try {
        const [detailRes, msgsRes] = await Promise.all([
          socialApi.dmConversationDetail(realConversationId),
          socialApi.dmMessages(realConversationId, undefined, 30),
        ]);
        if (cancelled) return;
        setActiveDetail(detailRes);
        setMessages([...msgsRes.items].reverse());
        setOlderCursor(msgsRes.nextCursor);

        if (detailRes.status === 'ACTIVE') {
          void socialApi.dmMarkRead(realConversationId).catch(() => undefined);
          setConversations((prev) => prev.map((c) => (c.id === realConversationId ? { ...c, unreadCount: 0 } : c)));
        }
        if (detailRes.status === 'PENDING' && detailRes.myRole === 'RECIPIENT') {
          setFolder('requests');
        }
      } catch {
        if (!cancelled) {
          addToast('error', 'Conversation unavailable.');
          router.replace('/messages');
        }
      } finally {
        if (!cancelled) setLoadingMessages(false);
      }
    };
    void loadActive();
    return () => {
      cancelled = true;
    };
  }, [isNormal, realConversationId, addToast, router]);

  useEffect(() => {
    if (!isNormal || conversationId !== 'new' || !draftTarget?.id) {
      setDraftPeer(null);
      return;
    }
    let cancelled = false;
    setDraftPeer({
      id: draftTarget.id,
      username: draftTarget.username ?? 'user',
      name: draftTarget.name ?? draftTarget.username ?? 'New message',
      avatarUrl: null,
      verifiedBadge: false,
      showActivityStatus: false,
      online: false,
      lastActiveAt: null,
    });
    void socialApi.getProfile(draftTarget.id).then((prof) => {
      if (!cancelled && prof) {
        setDraftPeer((prev) => prev ? { ...prev, name: prof.displayName || prev.name, verifiedBadge: prof.verifiedBadge } : prev);
      }
    }).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [isNormal, conversationId, draftTarget?.id, draftTarget?.username, draftTarget?.name]);

  const { emitTypingStart, emitTypingStop } = useDmSocket(myUserId || null, realConversationId, isNormal, {
    onMessage: ({ conversationId: cid, message }) => {
      if (cid === realConversationId) {
        if ((message.mediaUrls && message.mediaUrls.length > 0) || message.sharedPostId) {
          void socialApi.dmMessages(cid, undefined, 30).then((res) => {
            setMessages([...res.items].reverse());
          }).catch(() => undefined);
        } else {
          setMessages((prev) => {
            if (prev.some((m) => m.id === message.id)) return prev;
            return [...prev, message];
          });
        }
        if (message.senderId !== myUserId && activeDetail?.status === 'ACTIVE') {
          void socialApi.dmMarkRead(cid).catch(() => undefined);
        }
      }
      void loadFolder(folder);
    },
    onUnsend: ({ conversationId: cid, messageId, unsentAt }) => {
      if (cid === realConversationId) {
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, unsentAt, text: null, body: null, mediaUrls: [], sharedPost: null } : m)),
        );
      }
      void loadFolder(folder);
    },
    onReaction: ({ conversationId: cid, messageId, reactions }) => {
      if (cid === realConversationId) {
        setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions } : m)));
      }
    },
    onRead: ({ conversationId: cid, userId: readerId, readAt }) => {
      if (cid === realConversationId && readerId !== myUserId) {
        setActiveDetail((prev) => (prev ? { ...prev, peerLastReadAt: readAt } : prev));
      }
    },
    onRequestAccepted: ({ conversationId: cid, systemMessage }) => {
      if (cid === realConversationId) {
        setActiveDetail((prev) => (prev ? { ...prev, status: 'ACTIVE', myRole: 'MEMBER' } : prev));
        setMessages((prev) => (prev.some((m) => m.id === systemMessage.id) ? prev : [...prev, systemMessage]));
      }
      void loadFolder(folder);
    },
    onTyping: ({ conversationId: cid, userId: typerId, active }) => {
      if (typerId === myUserId) return;
      if (typingTimersRef.current[cid]) window.clearTimeout(typingTimersRef.current[cid]);
      setTypingMap((prev) => ({ ...prev, [cid]: active }));
      if (active) {
        typingTimersRef.current[cid] = window.setTimeout(() => {
          setTypingMap((prev) => ({ ...prev, [cid]: false }));
        }, 3_500);
      }
    },
    onPresence: ({ userId: peerId, online, lastActiveAt }) => {
      setConversations((prev) =>
        prev.map((c) => (c.peer.id === peerId && c.peer.showActivityStatus ? { ...c, peer: { ...c.peer, online, lastActiveAt } } : c)),
      );
      setActiveDetail((prev) =>
        prev && prev.peer.id === peerId && prev.peer.showActivityStatus ? { ...prev, peer: { ...prev.peer, online, lastActiveAt } } : prev,
      );
    },
  });

  useEffect(() => {
    if (!isNormal) return;
    const poll = async () => {
      try {
        const res = await socialApi.callHistory(undefined, 5);
        const ringing = res.items.find((c) => c.status === 'RINGING' && c.initiatorId !== myUserId);
        setIncomingCall(ringing ?? null);
      } catch {
        // Ignore transient poll errors.
      }
    };
    const id = window.setInterval(() => void poll(), 8_000);
    return () => window.clearInterval(id);
  }, [isNormal, myUserId]);

  const sendPayload = async (payload: ComposedDmPayload, replaceTempId?: string) => {
    if (!myUserId) return;
    const tempId = replaceTempId ?? `temp-${crypto.randomUUID()}`;
    const optimistic: DmMessageView = {
      id: tempId,
      conversationId: realConversationId ?? 'new',
      senderId: myUserId,
      type: payload.type,
      body: payload.text ?? null,
      text: payload.text ?? null,
      mediaUrls: payload.mediaUrls ?? [],
      mediaMeta: null,
      sharedPostId: null,
      sharedPost: null,
      replyToMessageId: null,
      attachmentMediaId: null,
      attachmentType: null,
      linkPreviewUrl: null,
      linkPreviewTitle: null,
      linkPreviewDescription: null,
      createdAt: new Date().toISOString(),
      editedAt: null,
      unsentAt: null,
      reactions: [],
      clientTempId: tempId,
      deliveryState: 'sending',
    };

    setMessages((prev) => (replaceTempId ? prev.map((m) => (m.id === replaceTempId ? optimistic : m)) : [...prev, optimistic]));

    try {
      const sent = realConversationId
        ? await socialApi.dmSendMessage(realConversationId, payload)
        : await socialApi.dmSendDirect({ recipientId: draftPeer!.id, ...payload });
      setMessages((prev) => prev.map((m) => (m.id === tempId ? sent : m)));
      if (!realConversationId) {
        await loadFolder(folder);
        router.replace(`/messages/${sent.conversationId}`);
      } else {
        setActiveDetail((prev) => (prev ? { ...prev, sentByMeCount: prev.sentByMeCount + 1 } : prev));
        void loadFolder(folder);
      }
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === tempId ? { ...m, deliveryState: 'failed' } : m)));
    }
  };

  const handleStartChat = (selected: SelectedDmUser) => {
    const existing = conversations.find((c) => c.peer.id === selected.id);
    if (existing) {
      router.push(`/messages/${existing.id}`);
      return;
    }
    const qs = new URLSearchParams({ to: selected.id, username: selected.username, name: selected.name });
    router.push(`/messages/new?${qs.toString()}`);
  };

  const recentPeers: SelectedDmUser[] = useMemo(
    () => conversations.map((c) => ({ id: c.peer.id, username: c.peer.username, name: c.peer.name, avatarUrl: c.peer.avatarUrl })),
    [conversations],
  );

  const hasOpenChat = Boolean(realConversationId || draftPeer);

  if (isGuest) {
    return (
      <AppShell>
        <div className={s.shellCard}>
          <div className={s.emptyPane}>
            <div className={s.emptyIcon}>🔒</div>
            <h1 className={s.emptyTitle}>{tr('messages.guestLockedTitle')}</h1>
            <p className={s.emptySub}>{tr('messages.guestLockedDesc')}</p>
            <Link href="/complete-account"><Button>{tr('messages.completeAccountBtn')}</Button></Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className={s.shellCard}>
        <div className={`${s.inboxWrap} ${hasOpenChat ? s.mobileHidden : ''}`}>
          <DmInbox
            myUsername={user?.username ?? 'me'}
            myUserId={myUserId}
            folder={folder}
            activeConversationId={realConversationId}
            items={conversations}
            unreadRequestsCount={unreadRequestsCount}
            loading={loadingInbox}
            hasMore={Boolean(nextCursor)}
            loadingMore={loadingMoreInbox}
            onFolderChange={(next) => {
              setFolder(next);
              if (next === 'requests') router.push('/messages/requests');
              else if (next === 'inbox' && conversationId === null) router.push('/messages');
            }}
            onSelectConversation={(id) => router.push(`/messages/${id}`)}
            onOpenCompose={() => setComposeOpen(true)}
            onLoadMore={() => { if (nextCursor) void loadFolder(folder, nextCursor); }}
            onMarkUnread={(conv) => void socialApi.dmMarkUnread(conv.id).then(() => loadFolder(folder))}
            onToggleMute={(conv) => void socialApi.muteConversation(conv.id, !Boolean(conv.mutedAt)).then(() => loadFolder(folder))}
            onToggleArchive={(conv) => void socialApi.archiveConversation(conv.id, !Boolean(conv.archivedAt)).then(() => {
              if (conv.id === realConversationId) router.push('/messages');
              void loadFolder(folder);
            })}
            onDeleteChat={(conv) => void socialApi.dmDeleteConversation(conv.id).then(() => {
              if (conv.id === realConversationId) router.push('/messages');
              void loadFolder(folder);
            })}
            onBlockUser={(conv) => void socialApi.dmBlockUser(conv.peer.id).then(() => {
              if (conv.id === realConversationId) router.push('/messages');
              void loadFolder(folder);
            })}
          />
        </div>

        <div className={`${s.chatWrap} ${!hasOpenChat ? s.mobileHidden : ''}`}>
          {hasOpenChat ? (
            <DmThread
              myUserId={myUserId}
              conversationId={realConversationId}
              draftPeer={draftPeer}
              detail={activeDetail}
              messages={messages}
              hasMoreOlder={Boolean(olderCursor)}
              loadingMessages={loadingMessages}
              typingActive={Boolean(realConversationId && typingMap[realConversationId])}
              onBack={() => router.push('/messages')}
              onLoadOlder={async () => {
                if (!realConversationId || !olderCursor) return;
                const res = await socialApi.dmMessages(realConversationId, olderCursor, 30);
                setOlderCursor(res.nextCursor);
                setMessages((prev) => [...res.items.reverse(), ...prev]);
              }}
              onSendMessage={(payload) => sendPayload(payload)}
              onRetryMessage={(failed) =>
                sendPayload(
                  { type: failed.type, ...(failed.text ? { text: failed.text } : {}), ...(failed.mediaUrls.length > 0 ? { mediaUrls: failed.mediaUrls } : {}) },
                  failed.clientTempId ?? failed.id,
                )
              }
              onUnsendMessage={async (messageId) => {
                const res = await socialApi.dmUnsendMessage(messageId);
                setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, unsentAt: res.unsentAt, text: null, body: null, mediaUrls: [], sharedPost: null } : m)));
              }}
              onReactMessage={async (messageId, emoji) => {
                const res = await socialApi.dmReactMessage(messageId, emoji);
                setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions: res.reactions } : m)));
              }}
              onAcceptRequest={async () => {
                if (!realConversationId) return;
                const res = await socialApi.dmAcceptRequest(realConversationId);
                setActiveDetail((prev) => (prev ? { ...prev, status: 'ACTIVE', myRole: 'MEMBER' } : prev));
                setMessages((prev) => [...prev, res.systemMessage]);
                setFolder('inbox');
                void loadFolder('inbox');
              }}
              onDeleteConversation={async () => {
                if (!realConversationId) return;
                await socialApi.dmDeleteConversation(realConversationId);
                router.push('/messages');
                void loadFolder(folder);
              }}
              onToggleMute={async () => {
                if (!activeDetail) return;
                await socialApi.muteConversation(activeDetail.id, !Boolean(activeDetail.mutedAt));
                setActiveDetail((prev) => (prev ? { ...prev, mutedAt: prev.mutedAt ? null : new Date().toISOString() } : prev));
                void loadFolder(folder);
              }}
              onToggleArchive={async () => {
                if (!activeDetail) return;
                await socialApi.archiveConversation(activeDetail.id, !Boolean(activeDetail.archivedAt));
                router.push('/messages');
                void loadFolder(folder);
              }}
              onBlockUser={async () => {
                const peerId = activeDetail?.peer.id ?? draftPeer?.id;
                if (!peerId) return;
                await socialApi.dmBlockUser(peerId);
                router.push('/messages');
                void loadFolder(folder);
              }}
              onTyping={() => { if (realConversationId) emitTypingStart(realConversationId); }}
              onStopTyping={() => { if (realConversationId) emitTypingStop(realConversationId); }}
            />
          ) : (
            <div className={s.emptyPane}>
              <div className={s.emptyIcon}>✉</div>
              <h1 className={s.emptyTitle}>{tr('messages.emptyTitle')}</h1>
              <p className={s.emptySub}>{tr('messages.emptySubtitle')}</p>
              <Button type="button" onClick={() => setComposeOpen(true)}>{tr('messages.sendMessageBtn')}</Button>
            </div>
          )}
        </div>
      </div>

      <DmNewMessageModal
        open={composeOpen}
        myUserId={myUserId}
        recentPeers={recentPeers}
        onClose={() => setComposeOpen(false)}
        onStartChat={handleStartChat}
      />

      <DmCallModal
        myUserId={myUserId}
        peerName={activeDetail?.peer.name ?? draftPeer?.name ?? 'Call'}
        peerAvatarUrl={activeDetail?.peer.avatarUrl ?? draftPeer?.avatarUrl ?? null}
        incomingCall={incomingCall}
        onDismissIncoming={() => setIncomingCall(null)}
      />
    </AppShell>
  );
}
