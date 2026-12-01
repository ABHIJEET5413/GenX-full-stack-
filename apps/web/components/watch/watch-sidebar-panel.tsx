'use client';

import { useEffect, useRef, useState } from 'react';
import { ListVideo, MessageSquare, Settings, Smile, Sparkles, Users } from 'lucide-react';
import type { WatchChatMessageDto, WatchPartyStateDto, WatchReactionEmoji } from '../../lib/watch-api';
import { youtubeThumbUrl } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import { WatchCommandMenu } from './watch-command-menu';
import { WatchSidebarPeople } from './watch-sidebar-people';
import { WatchSidebarQueue } from './watch-sidebar-queue';
import { WatchSidebarSettings } from './watch-sidebar-settings';
import s from './watch-sidebar-panel.module.css';

const REACTIONS: readonly WatchReactionEmoji[] = ['🔥', '😂', '❤️', '😮', '👏', '😭', '🥰', '🎉'];
const QUICK_EMOJIS = ['😂', '❤️', '🔥', '🥹', '😍', '👏', '😭', '✨', '🍿', '💋', '🫂', '🎉'];

export type WatchPanelTab = 'chat' | 'people' | 'queue' | 'settings';

function renderHighlightedBody(body: string) {
  const parts = body.split(/(@[a-zA-Z0-9_]+)/g);
  return parts.map((part, idx) =>
    part.startsWith('@') ? (
      <span key={idx} className={s.mentionTag}>{part}</span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

export function WatchSidebarPanel({
  party,
  myUserId,
  myDisplayName,
  isHost,
  isMod,
  canControl,
  isViewOnly,
  activeTab,
  onTabChange,
  messages,
  speakingUserIds,
  localMutedIds,
  perUserVolume,
  unlockedSecrets,
  onToggleLocalMute,
  onSetUserVolume,
  onSendChat,
  onSendReaction,
  onPartyUpdated,
  onOpenInvite,
  onEndRoomForAll,
}: {
  party: WatchPartyStateDto;
  myUserId: string;
  myDisplayName: string;
  isHost: boolean;
  isMod: boolean;
  canControl: boolean;
  isViewOnly: boolean;
  activeTab: WatchPanelTab;
  onTabChange: (tab: WatchPanelTab) => void;
  messages: WatchChatMessageDto[];
  speakingUserIds: string[];
  localMutedIds: string[];
  perUserVolume: Record<string, number>;
  unlockedSecrets: string[];
  onToggleLocalMute: (uid: string) => void;
  onSetUserVolume: (uid: string, v: number) => void;
  onSendChat: (body: string) => Promise<void>;
  onSendReaction: (emoji: WatchReactionEmoji) => Promise<void>;
  onPartyUpdated: (party: WatchPartyStateDto) => void;
  onOpenInvite: () => void;
  onEndRoomForAll: () => void;
}) {
  const { tr } = useLocale();
  const [chatText, setChatText] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeTab === 'chat') bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeTab]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatText.trim();
    if (!text || busy || isViewOnly) return;
    setChatText('');
    setEmojiOpen(false);
    setBusy(true);
    try {
      await onSendChat(text);
    } catch {
      setChatText(text);
    } finally {
      setBusy(false);
    }
  };

  const activeMembers = party.members.filter((m) => m.active);
  const hostMember = activeMembers.find((m) => m.userId === party.hostId);
  const raisedCount = activeMembers.filter((m) => m.handRaised && !m.canSpeak).length;
  const thumb = youtubeThumbUrl(party.videoId);

  return (
    <aside className={s.panel} aria-label="Room panel" data-testid="watch-sidebar-panel">
      {/* Pinned Now Playing Block */}
      <div className={s.nowPlaying} data-testid="watch-now-playing">
        {thumb && <img src={thumb} alt={party.videoTitle} className={s.npThumb} />}
        <div className={s.npMeta}>
          <span className={s.npEyebrow}>{tr('watch.nowPlayingLabel')}</span>
          <span className={s.npTitle} title={party.videoTitle}>{party.videoTitle}</span>
          <span className={s.npSub}>
            {tr('watch.hostedBy')} {hostMember?.displayName || hostMember?.username || 'Host'} · {activeMembers.length}/{party.limits.maxParticipants}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className={s.tabs} role="tablist">
        <button type="button" role="tab" aria-selected={activeTab === 'chat'} className={`${s.tabBtn} ${activeTab === 'chat' ? s.tabActive : ''}`} onClick={() => onTabChange('chat')} data-testid="watch-tab-chat">
          <MessageSquare size={13} /> {tr('watch.chatTab')}
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'people'} className={`${s.tabBtn} ${activeTab === 'people' ? s.tabActive : ''}`} onClick={() => onTabChange('people')} data-testid="watch-tab-people">
          <Users size={13} /> {activeMembers.length}
          {raisedCount > 0 && (isHost || isMod) && (
            <span style={{ width: 7, height: 7, borderRadius: 999, background: '#f59e0b' }} />
          )}
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'queue'} className={`${s.tabBtn} ${activeTab === 'queue' ? s.tabActive : ''}`} onClick={() => onTabChange('queue')} data-testid="watch-tab-queue">
          <ListVideo size={13} /> {party.queue.length}
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'settings'} className={`${s.tabBtn} ${activeTab === 'settings' ? s.tabActive : ''}`} onClick={() => onTabChange('settings')} data-testid="watch-tab-settings">
          <Settings size={13} /> {tr('watch.settingsTab')}
        </button>
      </div>

      {activeTab === 'chat' && (
        <>
          <div className={s.body} data-testid="watch-chat-list">
            {messages.length === 0 && (
              <div style={{ margin: 'auto', textAlign: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.55)', padding: 16 }}>
                Say hi or type <strong>/kiss</strong>, <strong>/hug</strong>, or <strong>/hearts</strong> ✨
              </div>
            )}
            {messages.map((m) =>
              m.kind === 'SYSTEM' ? (
                <div key={m.id} className={s.chatSystem} data-testid="watch-chat-system">{m.body}</div>
              ) : m.kind === 'EFFECT' ? (
                <div key={m.id} className={s.chatEffect} data-testid={`watch-chat-effect-${m.id}`}>{m.body}</div>
              ) : (
                <div key={m.id} className={s.chatMsg} data-testid={`watch-chat-msg-${m.id}`}>
                  {m.senderAvatarUrl ? (
                    <img src={m.senderAvatarUrl} alt={m.senderDisplayName} className={s.chatAvatar} />
                  ) : (
                    <span className={s.chatAvatar}>{(m.senderDisplayName || m.senderUsername).slice(0, 1).toUpperCase()}</span>
                  )}
                  <div className={s.chatBubble}>
                    <div>
                      <span className={s.chatAuthor}>{m.senderDisplayName || m.senderUsername}</span>
                      <span className={s.chatTime}>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div>{renderHighlightedBody(m.body)}</div>
                  </div>
                </div>
              ),
            )}
            <div ref={bottomRef} />
          </div>

          {!isViewOnly && (
            <div className={s.reactionBar} aria-label="Quick reactions">
              {REACTIONS.map((emoji) => (
                <button key={emoji} type="button" className={s.emojiBtn} onClick={() => void onSendReaction(emoji)} data-testid={`watch-react-${emoji}`}>
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {isViewOnly ? (
            <div className={s.composerArea} style={{ textAlign: 'center', fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)' }} data-testid="watch-chat-view-only">
              {tr('watch.viewOnlyHint')}
            </div>
          ) : (
            <div className={s.composerArea}>
              <WatchCommandMenu
                draft={chatText}
                members={activeMembers}
                unlockedSecrets={unlockedSecrets}
                onSelectCommand={(spec) => {
                  setChatText(spec.acceptsText ? `/${spec.command} ` : `/${spec.command}`);
                  inputRef.current?.focus();
                }}
                onSelectMention={(username) => {
                  setChatText((prev) => prev.replace(/@[a-zA-Z0-9_]*$/, `@${username} `));
                  inputRef.current?.focus();
                }}
              />

              {emojiOpen && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: 6, borderRadius: 12, background: 'rgba(20,21,36,0.96)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  {QUICK_EMOJIS.map((em) => (
                    <button key={em} type="button" className={s.emojiBtn} onClick={() => { setChatText((t) => `${t}${em}`); inputRef.current?.focus(); }}>
                      {em}
                    </button>
                  ))}
                </div>
              )}

              {party.slowModeSec > 0 && !isHost && !isMod && (
                <span style={{ fontSize: '0.68rem', color: '#fde68a' }}>
                  Slow mode enabled · 1 message every {party.slowModeSec}s
                </span>
              )}

              <form className={s.composerRow} onSubmit={(e) => void handleChatSubmit(e)}>
                <button
                  type="button"
                  className={s.miniBtn}
                  style={{ height: 34, padding: '0 8px' }}
                  onClick={() => { setChatText('/'); inputRef.current?.focus(); }}
                  aria-label="Open slash commands"
                  title="Couple & room tricks (/)"
                  data-testid="watch-slash-trigger"
                >
                  <Sparkles size={14} color="#f472b6" />
                </button>
                <button
                  type="button"
                  className={s.miniBtn}
                  style={{ height: 34, padding: '0 8px' }}
                  onClick={() => setEmojiOpen((v) => !v)}
                  aria-label="Emoji picker"
                >
                  <Smile size={14} />
                </button>
                <input
                  ref={inputRef}
                  className={s.input}
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder={tr('watch.chatPlaceholderV2')}
                  maxLength={500}
                  data-testid="watch-chat-input"
                />
                <button type="submit" className={s.primaryBtn} disabled={!chatText.trim() || busy} data-testid="watch-chat-send">
                  Send
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {activeTab === 'people' && (
        <WatchSidebarPeople
          party={party}
          myUserId={myUserId}
          isHost={isHost}
          isMod={isMod}
          speakingUserIds={speakingUserIds}
          localMutedIds={localMutedIds}
          perUserVolume={perUserVolume}
          onToggleLocalMute={onToggleLocalMute}
          onSetUserVolume={onSetUserVolume}
          onPartyUpdated={onPartyUpdated}
        />
      )}

      {activeTab === 'queue' && (
        <WatchSidebarQueue
          party={party}
          myUserId={myUserId}
          myDisplayName={myDisplayName}
          canControl={canControl}
          isViewOnly={isViewOnly}
          onPartyUpdated={onPartyUpdated}
        />
      )}

      {activeTab === 'settings' && (
        <WatchSidebarSettings
          party={party}
          isHost={isHost}
          isMod={isMod}
          onPartyUpdated={onPartyUpdated}
          onOpenInvite={onOpenInvite}
          onEndRoomForAll={onEndRoomForAll}
        />
      )}
    </aside>
  );
}
