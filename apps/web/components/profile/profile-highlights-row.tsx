'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Sparkles } from 'lucide-react';
import { Button, Modal, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import { socialApi } from '../../lib/social-api';
import type { HighlightSummary, StoryDetail } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import s from './profile-ext.module.css';

function orderHighlights(list: HighlightSummary[], savedOrder: string[]): HighlightSummary[] {
  if (savedOrder.length === 0) return list;
  const rank = new Map(savedOrder.map((id, idx) => [id, idx]));
  return [...list].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
}

export function ProfileHighlightsRow({ userId, isOwnProfile }: { userId: string; isOwnProfile: boolean }) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [items, setItems] = useState<HighlightSummary[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [ownStories, setOwnStories] = useState<StoryDetail[]>([]);
  const [loadingStories, setLoadingStories] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const storageKey = `genx:highlight-order:${userId}`;

  const loadHighlights = useCallback(async () => {
    try {
      const res = await socialApi.listHighlights(userId, undefined, 20);
      let savedOrder: string[] = [];
      if (typeof window !== 'undefined') {
        try {
          const raw = window.localStorage.getItem(storageKey);
          if (raw) savedOrder = JSON.parse(raw) as string[];
        } catch {
          savedOrder = [];
        }
      }
      setItems(orderHighlights(res.items, savedOrder));
    } catch {
      setItems([]);
    }
  }, [userId, storageKey]);

  useEffect(() => {
    void loadHighlights();
  }, [loadHighlights]);

  const openCreator = async () => {
    setTitle('');
    setSelectedIds([]);
    setCreateOpen(true);
    setLoadingStories(true);
    try {
      const feed = await socialApi.storyFeed(undefined, 30);
      setOwnStories(feed.items.filter((st) => st.authorId === userId));
    } catch {
      setOwnStories([]);
    } finally {
      setLoadingStories(false);
    }
  };

  const moveHighlight = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    if (!moved) return;
    next.splice(nextIdx, 0, moved);
    setItems(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next.map((h) => h.id)));
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleCreate = async () => {
    if (!title.trim() || selectedIds.length === 0) return;
    setSaving(true);
    try {
      const firstStory = ownStories.find((st) => st.id === selectedIds[0]);
      await socialApi.createHighlight(title.trim(), selectedIds, firstStory?.media[0]?.mediaId);
      setCreateOpen(false);
      await loadHighlights();
      addToast('success', 'Highlight created.');
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (items.length === 0 && !isOwnProfile) return null;

  return (
    <>
      <section className={s.highlightsRow} aria-label={tr('profileV2.highlightsTitle')}>
        {items.map((hl, idx) => {
          const targetStoryId = hl.storyIds[0];
          const href = targetStoryId ? `/stories/${encodeURIComponent(targetStoryId)}` : '#';
          return (
            <div key={hl.id} className={s.highlightCell}>
              <Link href={href} className={s.highlightCircle} aria-label={hl.title}>
                <span className={s.highlightInner}>
                  {hl.title.slice(0, 1).toUpperCase() || <Sparkles size={18} />}
                </span>
              </Link>
              <span className={s.highlightTitle}>{hl.title}</span>
              {isOwnProfile && items.length > 1 && (
                <div className={s.highlightOrderBar}>
                  <button
                    type="button"
                    className={s.miniReorderBtn}
                    disabled={idx === 0}
                    aria-label={`Move ${hl.title} left`}
                    onClick={() => moveHighlight(idx, -1)}
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    className={s.miniReorderBtn}
                    disabled={idx === items.length - 1}
                    aria-label={`Move ${hl.title} right`}
                    onClick={() => moveHighlight(idx, 1)}
                  >
                    <ChevronRight size={12} />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {isOwnProfile && (
          <div className={s.highlightCell}>
            <button
              type="button"
              className={s.highlightCircle}
              aria-label={tr('profileV2.newHighlight')}
              onClick={() => void openCreator()}
            >
              <span className={s.highlightInner}>
                <Plus size={22} />
              </span>
            </button>
            <span className={s.highlightTitle}>{tr('profileV2.newHighlight')}</span>
          </div>
        )}
      </section>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={tr('profileV2.highlightsTitle')}
        size="sm"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              {tr('profileV2.cancel')}
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={saving}
              disabled={saving || !title.trim() || selectedIds.length === 0}
              onClick={() => void handleCreate()}
            >
              {tr('profileV2.createHighlightBtn')}
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            value={title}
            maxLength={40}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tr('profileV2.highlightTitlePlaceholder')}
            aria-label={tr('profileV2.highlightTitlePlaceholder')}
            style={{
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: 'var(--bg)',
              color: 'var(--ink)',
              font: 'inherit',
            }}
          />
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            {tr('profileV2.selectStoriesPrompt')}
          </span>
          {loadingStories ? (
            <Spinner size="sm" />
          ) : ownStories.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
              {tr('profileV2.noStoriesForHighlight')}
            </p>
          ) : (
            <div className={s.storyPickGrid}>
              {ownStories.map((st) => {
                const selected = selectedIds.includes(st.id);
                const firstUrl = st.media[0]?.url;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={selected}
                    className={`${s.storyPickBtn} ${selected ? s.storyPickActive : ''}`}
                    onClick={() =>
                      setSelectedIds((prev) =>
                        prev.includes(st.id) ? prev.filter((id) => id !== st.id) : [...prev, st.id],
                      )
                    }
                  >
                    {firstUrl ? (
                      <img src={firstUrl} alt="Story" className={s.storyPickThumb} />
                    ) : (
                      <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Story</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
