'use client';

import { useEffect, useRef } from 'react';
import { Send, ShieldCheck } from 'lucide-react';
import type { VoiceChatMessageDto } from '../../lib/voice-api';
import { VOICE_COMMUNITY_RULES } from '../../lib/voice-catalog';
import s from './voice-room-stage.module.css';

export function VoiceRoomChatRail({
  messages,
  slowModeSec,
  chatText,
  sendingChat,
  onChatTextChange,
  onSendChat,
  onSelectSender,
}: {
  messages: VoiceChatMessageDto[];
  slowModeSec: number;
  chatText: string;
  sendingChat: boolean;
  onChatTextChange: (val: string) => void;
  onSendChat: (e: React.FormEvent) => void;
  onSelectSender: (profileId: string) => void;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  return (
    <aside className={s.chatColumn} aria-label="Room chat">
      <div className={s.rulesBanner}>
        <ShieldCheck size={14} style={{ flexShrink: 0, marginTop: 1 }} />
        <span>{VOICE_COMMUNITY_RULES}</span>
      </div>

      <div ref={listRef} className={s.chatList} data-testid="voice-chat-list">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`${s.chatLine} ${m.kind === 'SYSTEM' ? s.chatSystem : ''} ${m.kind === 'GIFT' ? s.chatGift : ''} ${m.kind === 'LEVEL_UP' ? s.chatLevel : ''} ${m.kind === 'BOND' ? s.chatBond : ''}`}
          >
            {m.kind === 'TEXT' && m.senderProfileId ? (
              <>
                <button
                  type="button"
                  className={s.chatSenderBtn}
                  onClick={() => onSelectSender(m.senderProfileId!)}
                >
                  {m.senderLevelEmoji} Lv.{m.senderLevel} {m.senderName}:
                </button>
                <span>{m.body}</span>
              </>
            ) : (
              <span>{m.body}</span>
            )}
          </div>
        ))}
      </div>

      <form className={s.chatForm} onSubmit={onSendChat}>
        <input
          className={s.chatInput}
          value={chatText}
          maxLength={320}
          placeholder={slowModeSec > 0 ? `Slow mode (${slowModeSec}s)...` : 'Say something kind in the room...'}
          onChange={(e) => onChatTextChange(e.target.value)}
          data-testid="voice-chat-input"
        />
        <button
          type="submit"
          className={s.chatSendBtn}
          disabled={sendingChat || !chatText.trim()}
          data-testid="voice-chat-send-btn"
        >
          <Send size={14} />
        </button>
      </form>
    </aside>
  );
}
