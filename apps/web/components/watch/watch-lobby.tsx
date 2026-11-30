'use client';

import { useState } from 'react';
import { Lock, Play, Plus, RefreshCw, Tv, Users } from 'lucide-react';
import { formatApiError } from '../../lib/error-messages';
import {
  watchApi,
  type WatchControlPolicy,
  type WatchPartyStateDto,
  type WatchRoomTheme,
} from '../../lib/watch-api';
import { parseYouTubeVideoId, youtubeThumbUrl } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import s from './watch-lobby.module.css';

const STARTER_VIDEOS = [
  { label: 'Lofi Beats', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk', title: 'Lofi Hip Hop Radio — Beats to Study/Relax' },
  { label: 'Big Buck Bunny 4K', url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', title: 'Big Buck Bunny 60fps 4K' },
  { label: 'YouTube Demo', url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE', title: 'YouTube Developers Live' },
] as const;

export function WatchLobby({
  parties,
  loading,
  onRefresh,
  onCreated,
  onOpenRoom,
}: {
  parties: WatchPartyStateDto[];
  loading: boolean;
  onRefresh: () => void;
  onCreated: (party: WatchPartyStateDto) => void;
  onOpenRoom: (partyId: string) => void;
}) {
  const { tr } = useLocale();
  const [title, setTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState<string>(STARTER_VIDEOS[1].url);
  const [videoTitle, setVideoTitle] = useState<string>(STARTER_VIDEOS[1].title);
  const [controlPolicy, setControlPolicy] = useState<WatchControlPolicy>('HOST_ONLY');
  const [theme, setTheme] = useState<WatchRoomTheme>('MIDNIGHT');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const parsedVideoId = parseYouTubeVideoId(sourceUrl);
  const previewThumb = youtubeThumbUrl(parsedVideoId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedVideoId) {
      setError('Please paste a valid YouTube link or 11-character video ID.');
      return;
    }
    setError('');
    setCreating(true);
    try {
      const party = await watchApi.createParty({
        title: title.trim() || tr('watch.roomTitlePlaceholder'),
        sourceUrl: sourceUrl.trim(),
        videoTitle: videoTitle.trim() || 'YouTube Video',
        controlPolicy,
        theme,
      });
      onCreated(party);
    } catch (err: unknown) {
      setError(formatApiError(err) || 'Could not create watch room.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={s.shell} data-testid="watch-lobby">
      <section className={s.hero}>
        <div className={s.badgeRow}>
          <span className={s.heroBadge}>
            <Lock size={12} aria-hidden="true" />
            {tr('watch.title')} · {tr('watch.tag')}
          </span>
          <span className={s.capNote}>{tr('watch.roomCapacityNote')}</span>
        </div>
        <h1 className={s.heroTitle}>{tr('watch.title')}</h1>
        <p className={s.heroSub}>{tr('watch.subtitle')}</p>
      </section>

      <div className={s.grid}>
        <form className={s.card} onSubmit={(e) => void handleCreate(e)} data-testid="watch-create-form">
          <h2 className={s.cardTitle}>
            <Plus size={18} aria-hidden="true" />
            {tr('watch.createRoom')}
          </h2>

          <div className={s.field}>
            <label className={s.label} htmlFor="watch-room-title">{tr('watch.roomTitleLabel')}</label>
            <input
              id="watch-room-title"
              className={s.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tr('watch.roomTitlePlaceholder')}
              maxLength={140}
              data-testid="watch-room-title-input"
            />
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="watch-youtube-url">{tr('watch.youtubeUrlLabel')}</label>
            <input
              id="watch-youtube-url"
              className={s.input}
              value={sourceUrl}
              onChange={(e) => {
                setSourceUrl(e.target.value);
                setVideoTitle('YouTube Video');
              }}
              placeholder={tr('watch.youtubeUrlPlaceholder')}
              required
              data-testid="watch-youtube-url-input"
            />
            <div className={s.starterRow}>
              {STARTER_VIDEOS.map((item) => (
                <button
                  key={item.url}
                  type="button"
                  className={s.starterChip}
                  onClick={() => {
                    setSourceUrl(item.url);
                    setVideoTitle(item.title);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {parsedVideoId && previewThumb && (
            <div className={s.previewBox}>
              <img src={previewThumb} alt={videoTitle} className={s.previewThumb} />
              <div className={s.previewMeta}>
                <span className={s.previewId}>YouTube · {parsedVideoId}</span>
                <span>{videoTitle}</span>
              </div>
            </div>
          )}

          <div className={s.field}>
            <span className={s.label}>{tr('watch.controlPolicyLabel')}</span>
            <div className={s.segmented} role="radiogroup" aria-label={tr('watch.controlPolicyLabel')}>
              <button
                type="button"
                className={`${s.segBtn} ${controlPolicy === 'HOST_ONLY' ? s.segBtnActive : ''}`}
                onClick={() => setControlPolicy('HOST_ONLY')}
              >
                {tr('watch.controlHostOnly')}
              </button>
              <button
                type="button"
                className={`${s.segBtn} ${controlPolicy === 'EVERYONE' ? s.segBtnActive : ''}`}
                onClick={() => setControlPolicy('EVERYONE')}
              >
                {tr('watch.controlEveryone')}
              </button>
            </div>
          </div>

          <div className={s.field}>
            <span className={s.label}>{tr('watch.themeLabel')}</span>
            <div className={s.themeGrid} role="radiogroup" aria-label={tr('watch.themeLabel')}>
              {([
                ['MIDNIGHT', 'watch.themeMidnight'],
                ['CINEMA', 'watch.themeCinema'],
                ['SUNSET', 'watch.themeSunset'],
                ['LOFI', 'watch.themeLofi'],
              ] as const).map(([val, key]) => (
                <button
                  key={val}
                  type="button"
                  className={`${s.segBtn} ${theme === val ? s.segBtnActive : ''}`}
                  onClick={() => setTheme(val)}
                >
                  {tr(key)}
                </button>
              ))}
            </div>
          </div>

          {error && <div className={s.errorText} role="alert">{error}</div>}

          <button type="submit" className={s.createBtn} disabled={creating || !parsedVideoId} data-testid="watch-create-submit">
            <Play size={16} fill="currentColor" aria-hidden="true" />
            {creating ? tr('watch.creating') : tr('watch.createRoom')}
          </button>
        </form>

        <section className={s.card} aria-label={tr('watch.activeRooms')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 className={s.cardTitle}>
              <Tv size={18} aria-hidden="true" />
              {tr('watch.activeRooms')}
            </h2>
            <button
              type="button"
              className={s.starterChip}
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh rooms"
            >
              <RefreshCw size={13} aria-hidden="true" />
            </button>
          </div>

          {parties.length === 0 ? (
            <div className={s.emptyBox} data-testid="watch-empty-rooms">
              <Tv size={30} strokeWidth={1.6} aria-hidden="true" />
              <strong>{tr('watch.emptyRoomsTitle')}</strong>
              <p>{tr('watch.emptyRoomsDesc')}</p>
            </div>
          ) : (
            <div className={s.roomList}>
              {parties.map((party) => {
                const thumb = youtubeThumbUrl(party.videoId);
                return (
                  <div key={party.id} className={s.roomItem} data-testid={`watch-room-item-${party.id}`}>
                    {thumb ? (
                      <img src={thumb} alt={party.videoTitle} className={s.roomThumb} />
                    ) : (
                      <div className={s.roomThumb} />
                    )}
                    <div className={s.roomInfo}>
                      <span className={s.roomName}>{party.title}</span>
                      <span className={s.roomMeta}>
                        <Users size={12} aria-hidden="true" />
                        {party.memberCount}/{party.limits?.maxParticipants ?? 12} · {party.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.enterBtn}
                      onClick={() => onOpenRoom(party.id)}
                      data-testid={`watch-enter-room-${party.id}`}
                    >
                      {tr('watch.inviteJoin')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
