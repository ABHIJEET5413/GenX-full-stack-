'use client';

import { useEffect, useState } from 'react';
import type { DmGifItem } from '../lib/dm-types';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';
import s from './dm-pickers.module.css';

const EMOJIS = [
  '❤️', '😂', '😮', '😢', '🙏', '👍', '🔥', '👏',
  '🎉', '💯', '✨', '😍', '🥳', '🤝', '🫶', '🙌',
  '😎', '🤩', '😭', '🤯', '💀', '👀', '💬', '🚀',
];

const STICKERS = [
  { icon: '🫶', label: 'Sending love' },
  { icon: '🔥', label: 'On fire!' },
  { icon: '🎉', label: 'Congrats!' },
  { icon: '🤝', label: 'Deal!' },
  { icon: '👋', label: 'Hey there' },
  { icon: '💯', label: '100%' },
];

export function DmEmojiPopover({
  onSelectEmoji,
  onSendSticker,
  onClose,
}: {
  onSelectEmoji: (emoji: string) => void;
  onSendSticker: (stickerText: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'emoji' | 'stickers'>('emoji');

  return (
    <div className={s.popover} role="dialog" aria-label="Emoji picker">
      <div className={s.tabs}>
        <div className={s.tabGroup}>
          <button
            type="button"
            className={`${s.tabBtn} ${tab === 'emoji' ? s.tabActive : ''}`}
            onClick={() => setTab('emoji')}
          >
            Emoji
          </button>
          <button
            type="button"
            className={`${s.tabBtn} ${tab === 'stickers' ? s.tabActive : ''}`}
            onClick={() => setTab('stickers')}
          >
            Stickers
          </button>
        </div>
        <button type="button" className={s.closeBtn} onClick={onClose} aria-label="Close">✕</button>
      </div>

      {tab === 'emoji' ? (
        <div className={s.emojiGrid}>
          {EMOJIS.map((em) => (
            <button key={em} type="button" className={s.emojiBtn} onClick={() => onSelectEmoji(em)}>
              {em}
            </button>
          ))}
        </div>
      ) : (
        <div className={s.stickerGrid}>
          {STICKERS.map((st) => (
            <button
              key={st.label}
              type="button"
              className={s.stickerBtn}
              onClick={() => {
                onSendSticker(`${st.icon} ${st.label}`);
                onClose();
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>{st.icon}</span>
              <span>{st.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function DmGifPopover({
  onSelectGif,
  onClose,
}: {
  onSelectGif: (gif: DmGifItem) => void;
  onClose: () => void;
}) {
  const { tr } = useLocale();
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<DmGifItem[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await socialApi.dmSearchGifs(query.trim(), 18, controller.signal);
        if (controller.signal.aborted) return;
        setConfigured(res.configured);
        setItems(res.items);
      } catch {
        if (!controller.signal.aborted) setItems([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query ? 300 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className={`${s.popover} ${s.popoverRight}`} role="dialog" aria-label="GIF picker">
      <div className={s.tabs}>
        <input
          type="search"
          className={s.searchInput}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search GIFs…"
          aria-label="Search GIFs"
        />
        <button type="button" className={s.closeBtn} onClick={onClose} aria-label="Close">✕</button>
      </div>

      {!configured ? (
        <div className={s.note}>{tr('messages.gifUnavailable')}</div>
      ) : loading && items.length === 0 ? (
        <div className={s.note}>…</div>
      ) : items.length === 0 ? (
        <div className={s.note}>No GIFs found</div>
      ) : (
        <div className={s.gifGrid}>
          {items.map((gif) => (
            <button
              key={gif.id}
              type="button"
              className={s.gifBtn}
              title={gif.title}
              onClick={() => {
                onSelectGif(gif);
                onClose();
              }}
            >
              <img src={gif.previewUrl} alt={gif.title} className={s.gifImg} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
