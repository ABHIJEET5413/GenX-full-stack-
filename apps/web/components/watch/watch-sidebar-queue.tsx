'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Play, Plus, Search, SkipForward, ThumbsUp, Trash2 } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { watchApi, type WatchPartyStateDto, type WatchYouTubeSearchItemDto } from '../../lib/watch-api';
import { parseYouTubeVideoId, youtubeThumbUrl } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import s from './watch-sidebar-panel.module.css';

export function WatchSidebarQueue({
  party,
  myUserId,
  myDisplayName,
  canControl,
  isViewOnly,
  onPartyUpdated,
}: {
  party: WatchPartyStateDto;
  myUserId: string;
  myDisplayName: string;
  canControl: boolean;
  isViewOnly: boolean;
  onPartyUpdated: (party: WatchPartyStateDto) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<WatchYouTubeSearchItemDto[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (!q || isViewOnly) { setResults([]); return; }
    let cancelled = false;
    setSearching(true);
    const t = window.setTimeout(() => {
      void watchApi.searchYouTube(q, 5)
        .then((res) => { if (!cancelled) setResults(res.items ?? []); })
        .catch(() => { if (!cancelled) setResults([]); })
        .finally(() => { if (!cancelled) setSearching(false); });
    }, 220);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [query, isViewOnly]);

  const addVideo = async (url: string, title?: string) => {
    try {
      const updated = await watchApi.mutateQueue(party.id, {
        action: 'ADD',
        url,
        ...(title ? { title } : {}),
        addedByName: myDisplayName,
      });
      onPartyUpdated(updated);
      setQuery('');
      setResults([]);
      addToast('success', 'Added to Up Next queue.');
    } catch {
      addToast('error', 'Could not add video to queue.');
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const vid = parseYouTubeVideoId(query);
    if (vid) {
      await addVideo(query.trim(), `YouTube · ${vid}`);
      return;
    }
    if (results[0]) {
      await addVideo(results[0].url, results[0].title);
    }
  };

  const eligibleVoters = Math.max(1, party.members.filter((m) => m.active && !m.isViewOnly).length);
  const skipThreshold = Math.max(1, Math.ceil(eligibleVoters / 2));

  return (
    <div className={s.body} data-testid="watch-queue-list">
      {!isViewOnly && (
        <form onSubmit={(e) => void handleQuickAdd(e)} style={{ display: 'grid', gap: 6 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={13} style={{ position: 'absolute', left: 10, top: 11, opacity: 0.55 }} aria-hidden="true" />
              <input
                className={s.input}
                style={{ width: '100%', paddingLeft: 30 }}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr('watch.queueSearchPlaceholder')}
                data-testid="watch-queue-url-input"
              />
            </div>
            <button type="submit" className={s.primaryBtn} disabled={!query.trim()} data-testid="watch-queue-add-btn">
              <Plus size={14} />
            </button>
          </div>

          {query.trim().length > 0 && (
            <div style={{ display: 'grid', gap: 5 }}>
              {searching && results.length === 0 && (
                <span style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.6)' }}>Searching YouTube…</span>
              )}
              {results.map((vid) => (
                <button
                  key={vid.videoId}
                  type="button"
                  className={s.queueItem}
                  style={{ textAlign: 'left', cursor: 'pointer', color: '#fff' }}
                  onClick={() => void addVideo(vid.url, vid.title)}
                >
                  <img src={vid.thumbnailUrl} alt={vid.title} className={s.queueThumb} />
                  <div className={s.queueMeta}>
                    <span className={s.queueTitle}>{vid.title}</span>
                    <span className={s.queueSub}>{vid.channelTitle} · Tap to add</span>
                  </div>
                  <Plus size={14} color="#ff2e93" />
                </button>
              ))}
            </div>
          )}
        </form>
      )}

      {!isViewOnly && party.queue.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.65)' }}>
            {party.queue.length} up next
          </span>
          <button
            type="button"
            className={s.miniBtn}
            onClick={() =>
              void watchApi
                .mutateQueue(party.id, { action: canControl ? 'PLAY_NEXT' : 'VOTE_SKIP' })
                .then(onPartyUpdated)
                .catch(() => undefined)
            }
            data-testid="watch-vote-skip-btn"
          >
            <SkipForward size={12} />
            {canControl
              ? tr('watch.skipToNext')
              : `${tr('watch.voteSkip')} (${party.skipVoteCount ?? 0}/${skipThreshold})`}
          </button>
        </div>
      )}

      {party.queue.length === 0 ? (
        <div style={{ padding: 20, textAlign: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.62)' }}>
          {tr('watch.queueEmpty')}
        </div>
      ) : (
        party.queue.map((item, idx) => {
          const thumb = youtubeThumbUrl(item.videoId);
          const votes = item.votes ?? [];
          const hasVoted = votes.includes(myUserId);
          return (
            <div key={item.id} className={s.queueItem} data-testid={`watch-queue-item-${item.id}`}>
              {thumb && <img src={thumb} alt={item.title} className={s.queueThumb} />}
              <div className={s.queueMeta}>
                <span className={s.queueTitle}>{item.title}</span>
                <span className={s.queueSub}>by {item.addedByName}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                {!isViewOnly && (
                  <button
                    type="button"
                    className={`${s.miniBtn} ${hasVoted ? s.miniBtnActive : ''}`}
                    style={{ padding: '0 6px' }}
                    aria-label="Upvote video"
                    onClick={() => void watchApi.mutateQueue(party.id, { action: 'UPVOTE', itemId: item.id }).then(onPartyUpdated)}
                  >
                    <ThumbsUp size={11} /> {votes.length}
                  </button>
                )}
                {canControl && idx > 0 && (
                  <button
                    type="button"
                    className={s.miniBtn}
                    style={{ padding: '0 5px' }}
                    aria-label="Move up"
                    onClick={() => void watchApi.mutateQueue(party.id, { action: 'REORDER', itemId: item.id, direction: 'UP' }).then(onPartyUpdated)}
                  >
                    <ArrowUp size={11} />
                  </button>
                )}
                {canControl && idx < party.queue.length - 1 && (
                  <button
                    type="button"
                    className={s.miniBtn}
                    style={{ padding: '0 5px' }}
                    aria-label="Move down"
                    onClick={() => void watchApi.mutateQueue(party.id, { action: 'REORDER', itemId: item.id, direction: 'DOWN' }).then(onPartyUpdated)}
                  >
                    <ArrowDown size={11} />
                  </button>
                )}
                {canControl && (
                  <>
                    <button
                      type="button"
                      className={s.miniBtn}
                      style={{ padding: '0 6px' }}
                      aria-label="Play now"
                      onClick={() => void watchApi.mutateQueue(party.id, { action: 'PLAY_ITEM', itemId: item.id }).then(onPartyUpdated)}
                    >
                      <Play size={11} fill="currentColor" />
                    </button>
                    <button
                      type="button"
                      className={`${s.miniBtn} ${s.dangerBtn}`}
                      style={{ padding: '0 6px' }}
                      aria-label="Remove from queue"
                      onClick={() => void watchApi.mutateQueue(party.id, { action: 'REMOVE', itemId: item.id }).then(onPartyUpdated)}
                    >
                      <Trash2 size={11} />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
