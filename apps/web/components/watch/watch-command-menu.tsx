'use client';

import { Sparkles } from 'lucide-react';
import { WATCH_SLASH_COMMANDS, type WatchSlashCommandSpec } from '../../lib/watch-commands';
import type { WatchMemberDto } from '../../lib/watch-api';

const SECRET_STORAGE_KEY = 'genx.watch.unlockedSecrets';

export function getUnlockedWatchSecrets(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SECRET_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function rememberUnlockedWatchSecret(cmd: string): void {
  if (typeof window === 'undefined') return;
  const cur = new Set(getUnlockedWatchSecrets());
  cur.add(cmd);
  try { window.localStorage.setItem(SECRET_STORAGE_KEY, JSON.stringify([...cur])); } catch { /* ignore */ }
}

export function filterWatchCommands(draft: string, unlockedSecrets: string[]): WatchSlashCommandSpec[] {
  if (!draft.startsWith('/')) return [];
  const token = draft.slice(1).split(/\s+/)[0]?.toLowerCase() ?? '';
  return WATCH_SLASH_COMMANDS.filter((c) => {
    if (c.secret && !unlockedSecrets.includes(c.command)) return false;
    if (!token) return true;
    return c.command.includes(token) || c.label.toLowerCase().includes(token) || (c.aliases ?? []).some((a) => a.includes(token));
  });
}

export function WatchCommandMenu({
  draft,
  members,
  unlockedSecrets,
  onSelectCommand,
  onSelectMention,
}: {
  draft: string;
  members: WatchMemberDto[];
  unlockedSecrets: string[];
  onSelectCommand: (spec: WatchSlashCommandSpec) => void;
  onSelectMention: (username: string) => void;
}) {
  const isSlash = draft.startsWith('/') && !draft.includes(' ');
  const mentionMatch = !isSlash ? /(?:^|\s)@([a-zA-Z0-9_]*)$/.exec(draft) : null;

  if (!isSlash && !mentionMatch) return null;

  if (isSlash) {
    const items = filterWatchCommands(draft, unlockedSecrets);
    return (
      <div
        role="listbox"
        aria-label="Slash commands"
        data-testid="watch-slash-menu"
        style={{
          position: 'absolute',
          left: 8,
          right: 8,
          bottom: 'calc(100% + 8px)',
          zIndex: 45,
          maxHeight: 270,
          overflowY: 'auto',
          borderRadius: 16,
          border: '1px solid rgba(255, 255, 255, 0.14)',
          background: 'rgba(13, 14, 26, 0.96)',
          backdropFilter: 'blur(14px)',
          boxShadow: '0 18px 44px rgba(0, 0, 0, 0.6)',
          padding: 6,
          display: 'grid',
          gap: 3,
        }}
      >
        <div style={{ padding: '4px 8px', fontSize: '0.7rem', fontWeight: 800, color: 'rgba(244,114,182,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Sparkles size={12} /> Couple & Room Tricks</span>
          <span style={{ opacity: 0.65 }}>Secret tricks exist ✨</span>
        </div>

        {items.length === 0 ? (
          <div style={{ padding: '10px 10px', fontSize: '0.76rem', color: 'rgba(255,255,255,0.68)' }} data-testid="watch-slash-unknown-hint">
            Unknown command — try <strong>/kiss</strong>, <strong>/hug</strong>, <strong>/hearts</strong>, <strong>/petals</strong>, or <strong>/note</strong>
          </div>
        ) : (
          items.map((spec) => (
            <button
              key={spec.command}
              type="button"
              role="option"
              onClick={() => onSelectCommand(spec)}
              data-testid={`watch-slash-opt-${spec.command}`}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '7px 9px',
                borderRadius: 11,
                border: '1px solid transparent',
                background: 'rgba(255,255,255,0.03)',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 9,
              }}
            >
              <span style={{ fontSize: '1.15rem', width: 26, textAlign: 'center' }}>{spec.icon}</span>
              <span style={{ display: 'grid', gap: 1, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 800 }}>
                  /{spec.command}{' '}
                  <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.65)' }}>— {spec.label}</span>
                </span>
                <span style={{ fontSize: '0.7rem', color: 'rgba(226,232,240,0.64)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {spec.description}
                </span>
              </span>
              {spec.secret && (
                <span style={{ fontSize: '0.64rem', fontWeight: 800, padding: '2px 6px', borderRadius: 999, background: 'rgba(192,132,252,0.22)', color: '#e9d5ff' }}>
                  Unlocked
                </span>
              )}
            </button>
          ))
        )}
      </div>
    );
  }

  const q = (mentionMatch?.[1] ?? '').toLowerCase();
  const matches = members
    .filter((m) => m.active && (m.username.toLowerCase().includes(q) || m.displayName.toLowerCase().includes(q)))
    .slice(0, 6);
  if (matches.length === 0) return null;

  return (
    <div
      role="listbox"
      aria-label="Mention participant"
      data-testid="watch-mention-menu"
      style={{
        position: 'absolute',
        left: 8,
        right: 8,
        bottom: 'calc(100% + 8px)',
        zIndex: 45,
        borderRadius: 14,
        border: '1px solid rgba(255, 255, 255, 0.14)',
        background: 'rgba(13, 14, 26, 0.96)',
        backdropFilter: 'blur(14px)',
        padding: 5,
        display: 'grid',
        gap: 2,
      }}
    >
      {matches.map((m) => (
        <button
          key={m.userId}
          type="button"
          onClick={() => onSelectMention(m.username)}
          style={{
            padding: '6px 9px',
            borderRadius: 9,
            border: 'none',
            background: 'transparent',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            fontWeight: 700,
          }}
        >
          <span>{m.displayName}</span>
          <span style={{ opacity: 0.58 }}>@{m.username}</span>
        </button>
      ))}
    </div>
  );
}
