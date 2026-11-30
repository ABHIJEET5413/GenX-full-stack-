'use client';

import { useState } from 'react';
import { AlertTriangle, SkipForward } from 'lucide-react';
import { parseYouTubeVideoId } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import s from './youtube-sync-player.module.css';

export function YouTubeErrorOverlay({
  errorCode,
  canControl,
  hasQueue,
  onSwapVideo,
  onPlayNextQueue,
}: {
  errorCode: number;
  canControl: boolean;
  hasQueue: boolean;
  onSwapVideo: (url: string, videoId: string) => void;
  onPlayNextQueue: () => void;
}) {
  const { tr } = useLocale();
  const [swapUrl, setSwapUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const vid = parseYouTubeVideoId(swapUrl);
    if (!vid || !canControl) return;
    onSwapVideo(swapUrl.trim(), vid);
    setSwapUrl('');
  };

  return (
    <div className={s.errorOverlay} role="alert" data-testid="watch-youtube-error">
      <div className={s.errorCard}>
        <AlertTriangle size={30} color="#f87171" style={{ marginInline: 'auto' }} aria-hidden="true" />
        <h3 className={s.errorTitle}>{tr('watch.videoErrorTitle')}</h3>
        <p className={s.errorDesc}>{tr('watch.videoErrorDesc')}</p>
        <span className={s.errorCode}>YouTube IFrame error code: {errorCode}</span>
        {canControl && (
          <form className={s.swapForm} onSubmit={handleSubmit}>
            <input
              className={s.swapInput}
              value={swapUrl}
              onChange={(e) => setSwapUrl(e.target.value)}
              placeholder={tr('watch.youtubeUrlPlaceholder')}
              data-testid="watch-error-swap-input"
            />
            <button type="submit" className={s.swapBtn} data-testid="watch-error-swap-btn">
              {tr('watch.pickAnotherVideo')}
            </button>
          </form>
        )}
        {canControl && hasQueue && (
          <button type="button" className={s.skipBtn} onClick={onPlayNextQueue}>
            <SkipForward size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} aria-hidden="true" />
            {tr('watch.skipToNext')}
          </button>
        )}
      </div>
    </div>
  );
}
