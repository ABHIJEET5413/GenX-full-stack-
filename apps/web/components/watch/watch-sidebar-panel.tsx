'use client';

import { useEffect, useRef, useState } from 'react';
import { Crown, ListVideo, MessageSquare, Mic, MicOff, Play, Settings, Trash2, Users, Video, VideoOff } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { socialApi } from '../../lib/social-api';
import {
  watchApi,
  type WatchChatMessageDto,
  type WatchControlPolicy,
  type WatchPartyStateDto,
  type WatchReactionEmoji,
  type WatchRoomTheme,
} from '../../lib/watch-api';
import { parseYouTubeVideoId } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import s from './watch-sidebar-panel.module.css';

const REACTIONS: readonly WatchReactionEmoji[] = ['🔥', '😂', '❤️', '😮', '👏', '😭'];

type PanelTab = 'chat' | 'people' | 'queue' | 'settings';

export function WatchSidebarPanel({
  party,
  myUserId,
  myDisplayName,
  isHost,
  canControl,
  messages,
  speakingUserIds,
  onSendChat,
  onSendReaction,
  onPartyUpdated,
  onEndRoomForAll,
}: {
  party: WatchPartyStateDto;
  myUserId: string;
  myDisplayName: string;
  isHost: boolean;
  canControl: boolean;
  messages: WatchChatMessageDto[];
  speakingUserIds: string[];
  onSendChat: (body: string) => Promise<void>;
  onSendReaction: (emoji: WatchReactionEmoji) => Promise<void>;
  onPartyUpdated: (party: WatchPartyStateDto) => void;
  onEndRoomForAll: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [tab, setTab] = useState<PanelTab>('chat');
  const [chatText, setChatText] = useState('');
  const [queueUrl, setQueueUrl] = useState('');
  const [queueTitle, setQueueTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const speakingSet = new Set(speakingUserIds);

  useEffect(() => {
    if (tab === 'chat') bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, tab]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatText.trim();
    if (!text || busy) return;
    setChatText('');
    setBusy(true);
    try {
      await onSendChat(text);
    } catch {
      setChatText(text);
    } finally {
      setBusy(false);
    }
  };

  const handleQueueAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const vid = parseYouTubeVideoId(queueUrl);
    if (!vid) {
      addToast('error', 'Paste a valid YouTube link or video ID.');
      return;
    }
    try {
      const updated = await watchApi.mutateQueue(party.id, {
        action: 'ADD',
        url: queueUrl.trim(),
        title: queueTitle.trim() || `YouTube · ${vid}`,
        addedByName: myDisplayName,
      });
      onPartyUpdated(updated);
      setQueueUrl('');
      setQueueTitle('');
    } catch {
      addToast('error', 'Could not add video to queue.');
    }
  };

  const handleModerate = async (targetUserId: string, action: 'KICK' | 'BAN' | 'TRANSFER_HOST' | 'MUTE_VOICE') => {
    try {
      const res = await watchApi.moderateMember(party.id, { targetUserId, action });
      onPartyUpdated(res.party);
    } catch {
      addToast('error', 'Action failed.');
    }
  };

  const handleReport = async (targetUserId: string) => {
    try {
      await socialApi.reportContent({
        targetType: 'USER',
        targetId: targetUserId,
        category: 'HARASSMENT',
        details: `Reported inside Watch Together room ${party.id}`,
      });
      addToast('success', 'Report submitted for safety review.');
    } catch {
      addToast('error', 'Could not submit report.');
    }
  };

  const handleBlock = async (targetUserId: string) => {
    try {
      await socialApi.block(targetUserId);
      if (isHost) {
        await watchApi.moderateMember(party.id, { targetUserId, action: 'BAN' }).then((r) => onPartyUpdated(r.party)).catch(() => undefined);
      }
      addToast('success', 'User blocked.');
    } catch {
      addToast('error', 'Could not block user.');
    }
  };

  const updateRoom = async (patch: { controlPolicy?: WatchControlPolicy; locked?: boolean; theme?: WatchRoomTheme }) => {
    try {
      const updated = await watchApi.updateSettings(party.id, patch);
      onPartyUpdated(updated);
    } catch {
      addToast('error', 'Could not update room settings.');
    }
  };

  const activeMembers = party.members.filter((m) => m.active);

  return (
    <aside className={s.panel} aria-label="Room panel" data-testid="watch-sidebar-panel">
      <div className={s.tabs} role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'chat'} className={`${s.tabBtn} ${tab === 'chat' ? s.tabActive : ''}`} onClick={() => setTab('chat')} data-testid="watch-tab-chat">
          <MessageSquare size={14} /> {tr('watch.chatTab')}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'people'} className={`${s.tabBtn} ${tab === 'people' ? s.tabActive : ''}`} onClick={() => setTab('people')} data-testid="watch-tab-people">
          <Users size={14} /> {activeMembers.length}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'queue'} className={`${s.tabBtn} ${tab === 'queue' ? s.tabActive : ''}`} onClick={() => setTab('queue')} data-testid="watch-tab-queue">
          <ListVideo size={14} /> {party.queue.length}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'settings'} className={`${s.tabBtn} ${tab === 'settings' ? s.tabActive : ''}`} onClick={() => setTab('settings')} data-testid="watch-tab-settings">
          <Settings size={14} /> {tr('watch.settingsTab')}
        </button>
      </div>

      {tab === 'chat' && (
        <>
          <div className={s.body} data-testid="watch-chat-list">
            {messages.map((m) =>
              m.kind === 'SYSTEM' ? (
                <div key={m.id} className={s.chatSystem}>{m.body}</div>
              ) : (
                <div key={m.id} className={s.chatMsg} data-testid={`watch-chat-msg-${m.id}`}>
                  <div>
                    <span className={s.chatAuthor}>{m.senderDisplayName || m.senderUsername}</span>
                    <span className={s.chatTime}>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div>{m.body}</div>
                </div>
              ),
            )}
            <div ref={bottomRef} />
          </div>
          <div className={s.reactionBar} aria-label="Quick reactions">
            {REACTIONS.map((emoji) => (
              <button key={emoji} type="button" className={s.emojiBtn} onClick={() => void onSendReaction(emoji)} data-testid={`watch-react-${emoji}`}>
                {emoji}
              </button>
            ))}
          </div>
          <form className={s.composer} onSubmit={(e) => void handleChatSubmit(e)}>
            <input
              className={s.input}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder={tr('watch.chatPlaceholder')}
              maxLength={500}
              data-testid="watch-chat-input"
            />
            <button type="submit" className={s.primaryBtn} disabled={!chatText.trim() || busy} data-testid="watch-chat-send">
              Send
            </button>
          </form>
        </>
      )}

      {tab === 'people' && (
        <div className={s.body} data-testid="watch-people-list">
          {activeMembers.map((m) => {
            const isSelf = m.userId === myUserId;
            const speaking = speakingSet.has(m.userId);
            return (
              <div key={m.userId} className={s.memberCard} data-testid={`watch-member-${m.userId}`}>
                <div className={s.memberTop}>
                  <span className={s.avatar}>{(m.displayName || m.username).slice(0, 1).toUpperCase()}</span>
                  <span className={s.memberName}>{m.displayName || m.username}{isSelf ? ' (You)' : ''}</span>
                  {m.role === 'HOST' && <span className={s.hostTag}><Crown size={10} style={{ marginRight: 3 }} />{tr('watch.hostBadge')}</span>}
                  {speaking && <span className={s.speakTag}>{tr('watch.speakingBadge')}</span>}
                  {m.micEnabled ? <Mic size={14} color="#34d399" /> : <MicOff size={14} color="rgba(255,255,255,0.4)" />}
                  {m.camEnabled ? <Video size={14} color="#38bdf8" /> : <VideoOff size={14} color="rgba(255,255,255,0.4)" />}
                </div>
                {!isSelf && (
                  <div className={s.actionRow}>
                    {isHost && m.micEnabled && (
                      <button type="button" className={s.miniBtn} onClick={() => void handleModerate(m.userId, 'MUTE_VOICE')}>
                        {tr('watch.muteVoice')}
                      </button>
                    )}
                    {isHost && (
                      <>
                        <button type="button" className={s.miniBtn} onClick={() => void handleModerate(m.userId, 'TRANSFER_HOST')}>
                          {tr('watch.transferHost')}
                        </button>
                        <button type="button" className={`${s.miniBtn} ${s.dangerBtn}`} onClick={() => void handleModerate(m.userId, 'KICK')}>
                          {tr('watch.kickMember')}
                        </button>
                        <button type="button" className={`${s.miniBtn} ${s.dangerBtn}`} onClick={() => void handleModerate(m.userId, 'BAN')}>
                          {tr('watch.banMember')}
                        </button>
                      </>
                    )}
                    <button type="button" className={s.miniBtn} onClick={() => void handleReport(m.userId)}>
                      {tr('watch.reportUser')}
                    </button>
                    <button type="button" className={`${s.miniBtn} ${s.dangerBtn}`} onClick={() => void handleBlock(m.userId)}>
                      {tr('watch.blockUser')}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'queue' && (
        <div className={s.body} data-testid="watch-queue-list">
          {canControl && (
            <form onSubmit={(e) => void handleQueueAdd(e)} style={{ display: 'grid', gap: 6 }}>
              <input className={s.input} value={queueUrl} onChange={(e) => setQueueUrl(e.target.value)} placeholder={tr('watch.youtubeUrlPlaceholder')} data-testid="watch-queue-url-input" />
              <div style={{ display: 'flex', gap: 6 }}>
                <input className={s.input} value={queueTitle} onChange={(e) => setQueueTitle(e.target.value)} placeholder="Optional title" />
                <button type="submit" className={s.primaryBtn} data-testid="watch-queue-add-btn">{tr('watch.queueAddBtn')}</button>
              </div>
            </form>
          )}
          {party.queue.length === 0 ? (
            <div style={{ padding: 18, textAlign: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{tr('watch.queueEmpty')}</div>
          ) : (
            party.queue.map((item) => (
              <div key={item.id} className={s.queueItem}>
                <div className={s.queueMeta}>
                  <span className={s.queueTitle}>{item.title}</span>
                  <span className={s.queueSub}>Added by {item.addedByName}</span>
                </div>
                {canControl && (
                  <>
                    <button
                      type="button"
                      className={s.miniBtn}
                      aria-label="Play now"
                      onClick={() => void watchApi.mutateQueue(party.id, { action: 'PLAY_ITEM', itemId: item.id }).then(onPartyUpdated)}
                    >
                      <Play size={12} fill="currentColor" />
                    </button>
                    <button
                      type="button"
                      className={`${s.miniBtn} ${s.dangerBtn}`}
                      aria-label="Remove from queue"
                      onClick={() => void watchApi.mutateQueue(party.id, { action: 'REMOVE', itemId: item.id }).then(onPartyUpdated)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div className={s.body} data-testid="watch-settings-panel">
          <div className={s.settingGroup}>
            <span className={s.settingLabel}>{tr('watch.controlPolicyLabel')}</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {(['HOST_ONLY', 'EVERYONE'] as const).map((pol) => (
                <button
                  key={pol}
                  type="button"
                  disabled={!isHost}
                  className={s.miniBtn}
                  style={party.controlPolicy === pol ? { borderColor: '#ff2e93', background: 'rgba(255,46,147,0.22)' } : undefined}
                  onClick={() => void updateRoom({ controlPolicy: pol })}
                >
                  {pol === 'HOST_ONLY' ? tr('watch.controlHostOnly') : tr('watch.controlEveryone')}
                </button>
              ))}
            </div>
          </div>

          <div className={s.settingGroup}>
            <span className={s.settingLabel}>{tr('watch.themeLabel')}</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {(['MIDNIGHT', 'CINEMA', 'SUNSET', 'LOFI'] as const).map((th) => (
                <button
                  key={th}
                  type="button"
                  disabled={!isHost}
                  className={s.miniBtn}
                  style={party.theme === th ? { borderColor: '#ff2e93', background: 'rgba(255,46,147,0.22)' } : undefined}
                  onClick={() => void updateRoom({ theme: th })}
                >
                  {th}
                </button>
              ))}
            </div>
          </div>

          {isHost && (
            <div className={s.settingGroup}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span>{tr('watch.lockRoom')}</span>
                <input type="checkbox" checked={party.locked} onChange={(e) => void updateRoom({ locked: e.target.checked })} />
              </label>
              <button
                type="button"
                className={`${s.miniBtn} ${s.dangerBtn}`}
                style={{ height: 36, fontSize: '0.8rem' }}
                onClick={onEndRoomForAll}
                data-testid="watch-end-room-btn"
              >
                {tr('watch.endRoomForAll')}
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
