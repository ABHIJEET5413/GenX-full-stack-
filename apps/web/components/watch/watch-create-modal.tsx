'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Globe, Lock, Play, Search, Users, X } from 'lucide-react';
import { WATCH_ROOM_TAGS } from '../../lib/watch-commands';
import { formatApiError } from '../../lib/error-messages';
import {
  watchApi,
  type WatchControlPolicy,
  type WatchPartyStateDto,
  type WatchRoomPrivacy,
  type WatchRoomTheme,
  type WatchVoicePolicy,
  type WatchYouTubeSearchItemDto,
} from '../../lib/watch-api';
import { parseYouTubeVideoId, youtubeThumbUrl } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import s from './watch-create-modal.module.css';

const DEFAULT_VIDEO: WatchYouTubeSearchItemDto = {
  videoId: 'aqz-KE-bpKQ',
  url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  title: 'Big Buck Bunny 60fps 4K — Official Blender Open Movie',
  channelTitle: 'Blender',
  thumbnailUrl: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
  category: 'Movies',
};

export function WatchCreateModal({
  open,
  initialVideo,
  onClose,
  onCreated,
}: {
  open: boolean;
  initialVideo?: WatchYouTubeSearchItemDto | null;
  onClose: () => void;
  onCreated: (party: WatchPartyStateDto) => void;
}) {
  const { tr } = useLocale();
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<WatchYouTubeSearchItemDto[]>([]);
  const [sourceUrl, setSourceUrl] = useState(DEFAULT_VIDEO.url);
  const [videoTitle, setVideoTitle] = useState(DEFAULT_VIDEO.title);
  const [title, setTitle] = useState('');
  const [privacy, setPrivacy] = useState<WatchRoomPrivacy>('PRIVATE');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [controlPolicy, setControlPolicy] = useState<WatchControlPolicy>('HOST_ONLY');
  const [voicePolicy, setVoicePolicy] = useState<WatchVoicePolicy>('OPEN');
  const [theme, setTheme] = useState<WatchRoomTheme>('MIDNIGHT');
  const [tags, setTags] = useState<string[]>(['Chill']);
  const [language, setLanguage] = useState('en');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialVideo) {
      setSourceUrl(initialVideo.url);
      setVideoTitle(initialVideo.title);
      if (!title) setTitle(initialVideo.title.slice(0, 60));
    }
  }, [open, initialVideo]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const q = searchText.trim() || 'lofi';
    const timer = window.setTimeout(() => {
      void watchApi
        .searchYouTube(q, 6)
        .then((res) => { if (!cancelled) setSearchResults(res.items ?? []); })
        .catch(() => { if (!cancelled) setSearchResults([DEFAULT_VIDEO]); });
    }, 180);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [open, searchText]);

  if (!open) return null;

  const parsedId = parseYouTubeVideoId(sourceUrl) ?? parseYouTubeVideoId(searchText);
  const thumb = youtubeThumbUrl(parsedId);

  const selectPrivacy = (next: WatchRoomPrivacy) => {
    setPrivacy(next);
    if (next === 'PUBLIC' && voicePolicy === 'OPEN') setVoicePolicy('STAGE_APPROVAL');
    if (next !== 'PUBLIC' && voicePolicy === 'STAGE_APPROVAL') setVoicePolicy('OPEN');
  };

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : prev.length < 4 ? [...prev, tag] : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalUrl = parseYouTubeVideoId(searchText) ? searchText.trim() : sourceUrl.trim();
    const vid = parseYouTubeVideoId(finalUrl);
    if (!vid) {
      setError('Pick a YouTube video or paste a valid YouTube link.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const party = await watchApi.createParty({
        title: title.trim() || videoTitle.slice(0, 80) || tr('watch.roomTitlePlaceholder'),
        sourceUrl: finalUrl,
        videoTitle: videoTitle.trim() || 'YouTube Video',
        privacy,
        controlPolicy,
        voicePolicy,
        theme,
        tags,
        language,
      });
      onCreated(party);
      onClose();
    } catch (err: unknown) {
      setError(formatApiError(err) || 'Could not start room.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={tr('watch.startRoom')} onClick={onClose} data-testid="watch-create-modal">
      <form className={s.modal} onClick={(e) => e.stopPropagation()} onSubmit={(e) => void handleSubmit(e)} data-testid="watch-create-form">
        <div className={s.header}>
          <h2 className={s.title}>{tr('watch.startRoom')}</h2>
          <button type="button" className={s.closeBtn} onClick={onClose} aria-label={tr('upload.close')}>
            <X size={16} />
          </button>
        </div>

        <div className={s.field}>
          <label className={s.label} htmlFor="watch-modal-yt">{tr('watch.searchOrPasteYt')}</label>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 12, opacity: 0.55 }} aria-hidden="true" />
            <input
              id="watch-modal-yt"
              className={s.input}
              style={{ width: '100%', paddingLeft: 36 }}
              value={searchText}
              onChange={(e) => {
                const v = e.target.value;
                setSearchText(v);
                if (parseYouTubeVideoId(v)) {
                  setSourceUrl(v);
                  setVideoTitle('YouTube Video');
                }
              }}
              placeholder={tr('watch.youtubeSearchPlaceholder')}
              data-testid="watch-youtube-url-input"
            />
          </div>

          {parsedId && thumb && (
            <div className={s.previewRow}>
              <img src={thumb} alt={videoTitle} className={s.previewThumb} />
              <div style={{ minWidth: 0, display: 'grid', gap: 3 }}>
                <strong style={{ fontSize: '0.84rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{videoTitle}</strong>
                <span style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.65)' }}>YouTube · {parsedId}</span>
              </div>
            </div>
          )}

          <div className={s.ytGrid}>
            {searchResults.map((item) => (
              <button
                key={item.videoId}
                type="button"
                className={`${s.ytTile} ${parsedId === item.videoId ? s.ytTileActive : ''}`}
                onClick={() => {
                  setSourceUrl(item.url);
                  setVideoTitle(item.title);
                }}
                data-testid={`watch-pick-yt-${item.videoId}`}
              >
                <img src={item.thumbnailUrl} alt={item.title} className={s.ytTileImg} loading="lazy" />
                <span className={s.ytTileTitle}>{item.title}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={s.field}>
          <span className={s.label}>{tr('watch.privacyLabel')}</span>
          <div className={s.privacyGrid} role="radiogroup" aria-label={tr('watch.privacyLabel')}>
            {([
              ['PRIVATE', Lock, tr('watch.privacyPrivate'), tr('watch.privacyPrivateDesc')],
              ['FRIENDS', Users, tr('watch.privacyFriends'), tr('watch.privacyFriendsDesc')],
              ['PUBLIC', Globe, tr('watch.privacyPublic'), tr('watch.privacyPublicDesc')],
            ] as const).map(([val, Icon, heading, desc]) => (
              <button
                key={val}
                type="button"
                className={`${s.privCard} ${privacy === val ? s.privCardActive : ''}`}
                onClick={() => selectPrivacy(val)}
                data-testid={`watch-privacy-${val}`}
              >
                <span className={s.privTitle}><Icon size={14} aria-hidden="true" /> {heading}</span>
                <span className={s.privDesc}>{desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={s.field}>
          <label className={s.label} htmlFor="watch-modal-title">{tr('watch.roomTitleLabel')}</label>
          <input
            id="watch-modal-title"
            className={s.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tr('watch.roomTitlePlaceholder')}
            maxLength={140}
            data-testid="watch-room-title-input"
          />
        </div>

        <button type="button" className={s.advToggle} onClick={() => setShowAdvanced((v) => !v)} data-testid="watch-advanced-toggle">
          {showAdvanced ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {tr('watch.customizeRoom')}
        </button>

        {showAdvanced && (
          <div className={s.advGrid}>
            <div className={s.field}>
              <span className={s.label}>{tr('watch.controlPolicyLabel')}</span>
              <div className={s.segRow}>
                {(['HOST_ONLY', 'EVERYONE'] as const).map((pol) => (
                  <button key={pol} type="button" className={`${s.segBtn} ${controlPolicy === pol ? s.segBtnActive : ''}`} onClick={() => setControlPolicy(pol)}>
                    {pol === 'HOST_ONLY' ? tr('watch.controlHostOnly') : tr('watch.controlEveryone')}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.field}>
              <span className={s.label}>{tr('watch.voicePolicyLabel')}</span>
              <div className={s.segRow}>
                {([
                  ['STAGE_APPROVAL', tr('watch.voiceStage')],
                  ['OPEN', tr('watch.voiceOpen')],
                  ['HOST_MOD_ONLY', tr('watch.voiceHostMod')],
                ] as const).map(([vp, label]) => (
                  <button key={vp} type="button" className={`${s.segBtn} ${voicePolicy === vp ? s.segBtnActive : ''}`} onClick={() => setVoicePolicy(vp)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.field}>
              <span className={s.label}>{tr('watch.themeLabel')}</span>
              <div className={s.segRow}>
                {(['MIDNIGHT', 'CINEMA', 'SUNSET', 'LOFI'] as const).map((th) => (
                  <button key={th} type="button" className={`${s.segBtn} ${theme === th ? s.segBtnActive : ''}`} onClick={() => setTheme(th)}>
                    {th}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.field}>
              <span className={s.label}>{tr('watch.vibeTagsLabel')} (max 4)</span>
              <div className={s.segRow}>
                {WATCH_ROOM_TAGS.map((tag) => (
                  <button key={tag} type="button" className={`${s.segBtn} ${tags.includes(tag) ? s.segBtnActive : ''}`} onClick={() => toggleTag(tag)}>
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.field}>
              <label className={s.label} htmlFor="watch-modal-lang">{tr('watch.languageLabel')}</label>
              <select id="watch-modal-lang" className={s.input} value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="es">Español</option>
                <option value="ja">日本語</option>
                <option value="ko">한국어</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        )}

        {error && <div className={s.errorBox} role="alert">{error}</div>}

        <button type="submit" className={s.submitBtn} disabled={creating || !parsedId} data-testid="watch-create-submit">
          <Play size={16} fill="currentColor" aria-hidden="true" />
          {creating ? tr('watch.creating') : tr('watch.goLiveBtn')}
        </button>
      </form>
    </div>
  );
}
