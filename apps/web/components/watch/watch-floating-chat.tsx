'use client';

import { useEffect, useRef, useState } from 'react';
import type { WatchChatMessageDto, WatchMemberDto, WatchReactionEmoji } from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import { WatchCommandMenu } from './watch-command-menu';
import s from './watch-floating-chat.module.css';

export type FloatingReactionItem = {
  id: string;
  emoji: WatchReactionEmoji;
  displayName: string;
  lanePct: number;
};

export type FloatingMessageItem = {
  id: string;
  senderDisplayName: string;
  body: string;
  expiresAtMs: number;
};

const isEditableElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

export function WatchFloatingChat({
  enabled,
  isFullscreen,
  isViewOnly,
  controlsVisible,
  floatingMessages,
  reactions,
  members,
  unlockedSecrets,
  onSendChat,
}: {
  enabled: boolean;
  isFullscreen: boolean;
  isViewOnly?: boolean;
  controlsVisible: boolean;
  floatingMessages: FloatingMessageItem[];
  reactions: FloatingReactionItem[];
  members: WatchMemberDto[];
  unlockedSecrets: string[];
  onSendChat: (body: string) => Promise<void> | void;
}) {
  const { tr } = useLocale();
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!enabled || isViewOnly) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (composerOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setComposerOpen(false);
          setDraft('');
        }
        return;
      }
      if (isEditableElement(e.target)) return;
      const isSingleChar = e.key.length === 1 && !/\s/.test(e.key);
      const shouldOpen =
        (isFullscreen && isSingleChar && e.key !== '?') ||
        (!isFullscreen && (e.key === 't' || e.key === 'T' || e.key === '/'));
      if (!shouldOpen) return;
      e.preventDefault();
      setComposerOpen(true);
      setDraft(isFullscreen || e.key === '/' ? e.key : '');
      window.setTimeout(() => inputRef.current?.focus(), 0);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [composerOpen, enabled, isFullscreen, isViewOnly]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || sending) return;
    setDraft('');
    setComposerOpen(false);
    setSending(true);
    try {
      await onSendChat(clean);
    } catch {
      setDraft(clean);
      setComposerOpen(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={s.overlay} aria-live="polite" data-testid="watch-floating-overlay">
      <div
        className={s.messagesStack}
        style={composerOpen ? { bottom: 162 } : isFullscreen && controlsVisible && !isViewOnly ? { bottom: 170 } : { bottom: 138 }}
        data-testid="watch-floating-messages"
      >
        {floatingMessages.slice(-5).map((msg) => (
          <div key={msg.id} className={s.bubble} data-testid={`watch-floating-msg-${msg.id}`}>
            <span className={s.sender}>{msg.senderDisplayName}:</span>
            <span>{msg.body}</span>
          </div>
        ))}
      </div>

      {composerOpen && !isViewOnly && (
        <div className={s.composerWrap} style={{ bottom: 100 }} onClick={(e) => e.stopPropagation()} data-testid="watch-floating-composer">
          <div style={{ position: 'relative' }}>
            <WatchCommandMenu
              draft={draft}
              members={members}
              unlockedSecrets={unlockedSecrets}
              onSelectCommand={(spec) => {
                setDraft(spec.acceptsText ? `/${spec.command} ` : `/${spec.command}`);
                inputRef.current?.focus();
              }}
              onSelectMention={(username) => {
                setDraft((prev) => prev.replace(/@[a-zA-Z0-9_]*$/, `@${username} `));
                inputRef.current?.focus();
              }}
            />
            <form className={s.composerForm} onSubmit={(e) => void handleSubmit(e)}>
              <input
                ref={inputRef}
                className={s.composerInput}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setComposerOpen(false);
                    setDraft('');
                  }
                }}
                placeholder={tr('watch.floatingChatPlaceholder')}
                maxLength={500}
                autoFocus
                data-testid="watch-floating-input"
              />
              <button type="submit" className={s.composerSend} disabled={!draft.trim() || sending} data-testid="watch-floating-send">
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {isFullscreen && controlsVisible && !composerOpen && !isViewOnly && (
        <div className={s.hint} style={{ bottom: 138 }}>{tr('watch.floatingChatHint')}</div>
      )}

      <div className={s.reactionsLayer} aria-hidden="true">
        {reactions.map((r) => (
          <span key={r.id} className={s.reactionBurst} style={{ right: `${r.lanePct}%` }}>
            {r.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}

export function toFloatingMessage(msg: WatchChatMessageDto): FloatingMessageItem {
  return {
    id: msg.id,
    senderDisplayName: msg.senderDisplayName || msg.senderUsername,
    body: msg.body,
    expiresAtMs: Date.now() + 6_500,
  };
}
