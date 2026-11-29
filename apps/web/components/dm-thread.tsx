'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { ArrowDown, ArrowLeft, Ghost, Info, Lock, Phone, Search, Video } from 'lucide-react';
import { Avatar, Button, Spinner, useToast } from '@genx/ui-kit';
import { formatActivityLine } from '../lib/dm-format';
import type { DmConversationDetail, DmConversationListItem, DmMessageView, DmPeerSummary } from '../lib/dm-types';
import { useLocale } from './app-providers';
import { useCallPip } from './call-pip-provider';
import { DmEditModal } from './dm/dm-edit-modal';
import { DmForwardModal } from './dm/dm-forward-modal';
import { DmThreadSearch } from './dm/dm-thread-search';
import { DmComposer, type ComposedDmPayload } from './dm-composer';
import { DmInfoDrawer } from './dm-info-drawer';
import { DmMessageBubble } from './dm-message-bubble';
import { DmReportModal } from './dm-report-modal';
import s from './dm-thread.module.css';

const TWO_HOURS_MS = 2 * 60 * 60 * 1_000;
const TWO_MINUTES_MS = 2 * 60 * 1_000;

export function DmThread({
  myUserId,
  conversationId,
  draftPeer,
  detail,
  conversations,
  groupTitle,
  pinned,
  isOffline,
  messages,
  hasMoreOlder,
  loadingMessages,
  typingActive,
  onBack,
  onLoadOlder,
  onSendMessage,
  onEditMessage,
  onRetryMessage,
  onUnsendMessage,
  onReactMessage,
  onAcceptRequest,
  onDeleteConversation,
  onTogglePin,
  onToggleMute,
  onToggleArchive,
  onRestrictUser,
  onBlockUser,
  onTyping,
  onStopTyping,
}: {
  myUserId: string;
  conversationId: string | null;
  draftPeer: DmPeerSummary | null;
  detail: DmConversationDetail | null;
  conversations: DmConversationListItem[];
  groupTitle?: string;
  pinned: boolean;
  isOffline: boolean;
  messages: DmMessageView[];
  hasMoreOlder: boolean;
  loadingMessages: boolean;
  typingActive: boolean;
  onBack: () => void;
  onLoadOlder: () => Promise<void>;
  onSendMessage: (payload: ComposedDmPayload) => Promise<void>;
  onEditMessage: (messageId: string, body: string) => Promise<void>;
  onRetryMessage: (msg: DmMessageView) => Promise<void>;
  onUnsendMessage: (messageId: string) => Promise<void>;
  onReactMessage: (messageId: string, emoji: string) => Promise<void>;
  onAcceptRequest: () => Promise<void>;
  onDeleteConversation: () => Promise<void>;
  onTogglePin: () => void;
  onToggleMute: () => Promise<void>;
  onToggleArchive: () => Promise<void>;
  onRestrictUser: () => Promise<void>;
  onBlockUser: () => Promise<void>;
  onTyping: () => void;
  onStopTyping: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const { startDmCall, activeCallConversationId, activeCallStatusLabel, setMinimized, activeCall } = useCallPip();

  const [infoOpen, setInfoOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [vanishMode, setVanishMode] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<DmMessageView | null>(null);
  const [forwardTarget, setForwardTarget] = useState<DmMessageView | null>(null);
  const [replyTarget, setReplyTarget] = useState<{ id: string; senderName: string; preview: string } | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [nearBottom, setNearBottom] = useState(true);
  const [unreadBelow, setUnreadBelow] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevHeightRef = useRef<number | null>(null);

  const peer = detail?.peer ?? draftPeer;
  const isPending = detail?.status === 'PENDING';
  const myRole = detail?.myRole ?? 'MEMBER';
  const isPendingSenderLocked = Boolean(isPending && myRole === 'SENDER' && (detail?.sentByMeCount ?? 0) >= 1);
  const isPendingRecipient = Boolean(isPending && myRole === 'RECIPIENT');
  const isBlocked = Boolean(detail?.isBlocked);

  useEffect(() => {
    setInfoOpen(false);
    setSearchOpen(false);
    setVanishMode(false);
    setReplyTarget(null);
    setUnreadBelow(false);
    setNearBottom(true);
  }, [conversationId, draftPeer?.id]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (prevHeightRef.current !== null) {
      el.scrollTop += el.scrollHeight - prevHeightRef.current;
      prevHeightRef.current = null;
      return;
    }
    if (nearBottom) {
      el.scrollTop = el.scrollHeight;
      setUnreadBelow(false);
    } else if (messages.length > 0) {
      setUnreadBelow(true);
    }
  }, [messages.length, nearBottom, conversationId]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distanceFromBottom < 80;
    setNearBottom(atBottom);
    if (atBottom) setUnreadBelow(false);
  }, []);

  const handleFetchOlder = async () => {
    if (scrollRef.current) prevHeightRef.current = scrollRef.current.scrollHeight;
    setLoadingOlder(true);
    try { await onLoadOlder(); } finally { setLoadingOlder(false); }
  };

  const handleStartCall = async (mode: 'AUDIO' | 'VIDEO') => {
    if (!peer || isPending || !conversationId) {
      if (!conversationId && peer && !isPending) addToast('info', tr('calls.startFailed'));
      return;
    }
    await startDmCall({
      calleeId: peer.id,
      conversationId,
      type: mode === 'VIDEO' ? 'video' : 'audio',
      peer: { id: peer.id, username: peer.username, name: peer.name, avatarUrl: peer.avatarUrl },
    });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingFiles(false);
    if (isPendingRecipient || isPendingSenderLocked || isBlocked) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) setDroppedFiles(files);
  };

  const messageById = useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages]);

  if (!peer) return null;

  const displayName = groupTitle || peer.name || peer.username;
  const activityText = typingActive
    ? tr('messages.typingUser', { name: displayName })
    : formatActivityLine(peer.showActivityStatus, peer.online, peer.lastActiveAt, tr);

  let lastOwnSentIndex = -1;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const candidate = messages[i]!;
    if (candidate.senderId === myUserId && candidate.type !== 'SYSTEM' && !candidate.unsentAt && candidate.deliveryState !== 'sending') {
      lastOwnSentIndex = i;
      break;
    }
  }
  const lastOwnMsg = lastOwnSentIndex >= 0 ? messages[lastOwnSentIndex] : undefined;
  const showSeen = Boolean(
    !isPending && detail?.peerLastReadAt && lastOwnMsg && Date.parse(detail.peerLastReadAt) >= Date.parse(lastOwnMsg.createdAt) - 1_000,
  );

  return (
    <div
      className={`${s.threadRoot} ${vanishMode ? s.vanishSurface : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDraggingFiles(true); }}
      onDragLeave={() => setDraggingFiles(false)}
      onDrop={handleDrop}
    >
      <div className={s.threadMain}>
        <header className={s.header}>
          <div className={s.headerLeft}>
            <button type="button" className={s.backBtn} onClick={onBack} aria-label={tr('messages.backToInbox')}>
              <ArrowLeft size={20} strokeWidth={1.9} />
            </button>
            <Link href={`/u/${peer.username || peer.id}`} className={s.peerLink}>
              <Avatar
                {...(peer.avatarUrl ? { src: peer.avatarUrl } : {})}
                name={displayName}
                size="md"
                {...(peer.showActivityStatus ? { status: peer.online ? 'online' : 'offline' } : {})}
              />
              <span className={s.peerNames}>
                <span className={s.peerName}>{displayName}</span>
                {activityText && <span className={s.peerStatus}>{activityText}</span>}
              </span>
            </Link>
          </div>

          <div className={s.headerBtns}>
            <button type="button" className={s.iconBtn} disabled={isPending || isBlocked} title={isPending ? tr('messages.callDisabledPending') : tr('messages.audioCall')} aria-label={tr('messages.audioCall')} onClick={() => void handleStartCall('AUDIO')}>
              <Phone size={18} strokeWidth={1.9} />
            </button>
            <button type="button" className={s.iconBtn} disabled={isPending || isBlocked} title={isPending ? tr('messages.callDisabledPending') : tr('messages.videoCall')} aria-label={tr('messages.videoCall')} onClick={() => void handleStartCall('VIDEO')}>
              <Video size={18} strokeWidth={1.9} />
            </button>
            {conversationId && !isPending && (
              <>
                <button type="button" className={`${s.iconBtn} ${searchOpen ? s.iconBtnActive : ''}`} aria-label={tr('messages.searchInChat')} title={tr('messages.searchInChat')} onClick={() => setSearchOpen((v) => !v)}>
                  <Search size={18} strokeWidth={1.9} />
                </button>
                <button type="button" className={`${s.iconBtn} ${vanishMode ? s.iconBtnActive : ''}`} aria-label={tr('messages.vanishMode')} aria-pressed={vanishMode} title={tr('messages.vanishMode')} onClick={() => setVanishMode((v) => !v)}>
                  <Ghost size={18} strokeWidth={1.9} />
                </button>
              </>
            )}
            {conversationId && (
              <button type="button" className={`${s.iconBtn} ${infoOpen ? s.iconBtnActive : ''}`} aria-label={tr('messages.chatInfo')} title={tr('messages.chatInfo')} onClick={() => setInfoOpen((prev) => !prev)}>
                <Info size={18} strokeWidth={1.9} />
              </button>
            )}
          </div>
        </header>

        {isOffline && <div className={s.offlineBanner} role="status">{tr('messages.offlineBanner')}</div>}

        {vanishMode && (
          <div className={s.vanishBanner} role="status">
            <span><strong>{tr('messages.vanishModeOn')}.</strong> {tr('messages.vanishModeBanner')}</span>
            <button type="button" className={s.vanishTurnOff} onClick={() => setVanishMode(false)}>
              {tr('messages.turnOffVanish')}
            </button>
          </div>
        )}

        {searchOpen && (
          <DmThreadSearch
            conversationId={conversationId}
            messages={messages}
            onClose={() => setSearchOpen(false)}
            onJumpToMessage={(id) => document.getElementById(`dm-msg-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
          />
        )}

        {conversationId && activeCallConversationId === conversationId && activeCall && (
          <div className={s.activeCallBar}>
            <span><Phone size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />{activeCallStatusLabel}</span>
            {activeCall.minimized && (
              <button type="button" className={s.olderBtn} onClick={() => setMinimized(false)}>{tr('calls.expand')}</button>
            )}
          </div>
        )}

        <div ref={scrollRef} className={s.scrollArea} onScroll={handleScroll}>
          {hasMoreOlder && (
            <div className={s.olderWrap}>
              <button type="button" className={s.olderBtn} disabled={loadingOlder} onClick={() => void handleFetchOlder()}>
                {loadingOlder ? '…' : tr('messages.loadOlder')}
              </button>
            </div>
          )}

          {loadingMessages && messages.length === 0 ? (
            <div style={{ margin: 'auto' }}><Spinner /></div>
          ) : (
            messages.map((msg, idx) => {
              const prev = idx > 0 ? messages[idx - 1] : undefined;
              const next = idx < messages.length - 1 ? messages[idx + 1] : undefined;
              const msgMs = Date.parse(msg.createdAt);
              const showTimeDivider = !prev || msgMs - Date.parse(prev.createdAt) > TWO_HOURS_MS;
              const sameNext = Boolean(next && next.senderId === msg.senderId && next.type !== 'SYSTEM' && Date.parse(next.createdAt) - msgMs < TWO_MINUTES_MS);
              const isMine = msg.senderId === myUserId;
              const replyTo = msg.replyToMessageId ? messageById.get(msg.replyToMessageId) ?? null : null;

              return (
                <div key={msg.id} style={{ display: 'flex', flexDirection: 'column' }}>
                  <DmMessageBubble
                    msg={msg}
                    isMine={isMine}
                    showAvatar={!isMine && !sameNext}
                    showTimeDivider={showTimeDivider}
                    isGroupEnd={!sameNext}
                    peer={peer}
                    myUserId={myUserId}
                    replyToMessage={replyTo}
                    onReact={(id, emoji) => void onReactMessage(id, emoji)}
                    onUnsend={(id) => void onUnsendMessage(id)}
                    onReply={(target) => setReplyTarget({
                      id: target.id,
                      senderName: target.senderId === myUserId ? 'yourself' : displayName,
                      preview: target.text ?? target.body ?? tr('messages.previewAttachment'),
                    })}
                    onEdit={(target) => setEditTarget(target)}
                    onForward={(target) => setForwardTarget(target)}
                    onCopyToast={() => addToast('info', tr('messages.copiedToast'))}
                    onRetry={(m) => void onRetryMessage(m)}
                    onOpenImage={(url) => setLightboxUrl(url)}
                    onCallBack={(mode) => void handleStartCall(mode)}
                  />
                  {showSeen && idx === lastOwnSentIndex && <span className={s.seenRow}>{tr('messages.seenLabel')}</span>}
                </div>
              );
            })
          )}

          {typingActive && <div className={s.typingPill}>···</div>}

          {unreadBelow && (
            <button type="button" className={s.jumpPill} onClick={() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; setUnreadBelow(false); }}>
              <ArrowDown size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />{tr('messages.jumpNewMessages')}
            </button>
          )}
        </div>

        {isBlocked ? (
          <div className={s.noticeBanner}><Lock size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />Messaging is unavailable because this user is blocked.</div>
        ) : isPendingRecipient ? (
          <div className={s.pendingBar}>
            <strong>{tr('messages.pendingRecipientBanner', { username: peer.username })}</strong>
            <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{tr('messages.pendingRecipientSub')}</span>
            <div className={s.pendingActions}>
              <Button type="button" size="sm" onClick={() => void onAcceptRequest()}>{tr('messages.acceptBtn')}</Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => void onDeleteConversation()}>{tr('messages.deleteChat')}</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => void onBlockUser()}>{tr('messages.blockUser')}</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setReportOpen(true)}>{tr('messages.reportUser')}</Button>
            </div>
          </div>
        ) : isPendingSenderLocked ? (
          <div className={s.noticeBanner}>{tr('messages.pendingSenderLock')}</div>
        ) : (
          <DmComposer
            externalFiles={droppedFiles}
            replyTarget={replyTarget}
            vanishMode={vanishMode}
            onCancelReply={() => setReplyTarget(null)}
            onClearExternalFiles={() => setDroppedFiles([])}
            onTyping={onTyping}
            onStopTyping={onStopTyping}
            onSend={onSendMessage}
          />
        )}
      </div>

      {infoOpen && detail && (
        <DmInfoDrawer
          detail={detail}
          pinned={pinned}
          vanishMode={vanishMode}
          onClose={() => setInfoOpen(false)}
          onTogglePin={onTogglePin}
          onToggleVanish={setVanishMode}
          onOpenSearch={() => { setInfoOpen(false); setSearchOpen(true); }}
          onToggleMute={() => void onToggleMute()}
          onToggleArchive={() => void onToggleArchive()}
          onDeleteChat={() => void onDeleteConversation()}
          onRestrict={() => void onRestrictUser()}
          onBlock={() => void onBlockUser()}
          onOpenReport={() => setReportOpen(true)}
          onOpenImage={(url) => setLightboxUrl(url)}
        />
      )}

      {draggingFiles && <div className={s.dropOverlay}>Drop photos or videos to send</div>}

      {lightboxUrl && (
        <div className={s.lightboxBackdrop} role="dialog" aria-modal="true" onClick={() => setLightboxUrl(null)}>
          <img src={lightboxUrl} alt="Expanded media" className={s.lightboxImg} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <DmEditModal message={editTarget} onClose={() => setEditTarget(null)} onSave={onEditMessage} />
      <DmForwardModal message={forwardTarget} conversations={conversations} onClose={() => setForwardTarget(null)} />
      <DmReportModal open={reportOpen} targetUserId={peer.id} {...(conversationId ? { conversationId } : {})} onClose={() => setReportOpen(false)} />
    </div>
  );
}
