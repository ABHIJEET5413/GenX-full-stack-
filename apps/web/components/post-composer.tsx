'use client';

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { Button } from '@genx/ui-kit';
import { useLocale } from './app-providers';
import { formatApiError } from '../lib/error-messages';
import { socialApi } from '../lib/social-api';
import {
  CONTENT_PUBLISHED_EVENT,
  formatBytesMb,
  MAX_POST_FILES,
  measureMp4DurationMs,
  POST_IMAGE_TYPES,
  validatePostFileSelection,
  validateReelFileBasic,
} from './post-composer-media';
import styles from './post-composer.module.css';

export { CONTENT_PUBLISHED_EVENT } from './post-composer-media';

interface DraftMedia {
  file: File;
  previewUrl: string;
  altText: string;
}

interface ValidatedReel {
  file: File;
  previewUrl: string;
  durationMs: number;
}

export interface PostComposerProps {
  mode: 'POST' | 'REEL';
  disabled?: boolean;
  onPublished?: (detail: { kind: 'POST' | 'REEL'; scheduled: boolean }) => void;
}

export function PostComposer({ mode, disabled = false, onPublished }: PostComposerProps) {
  const { tr } = useLocale();
  const [draftMedia, setDraftMedia] = useState<DraftMedia[]>([]);
  const [reelMedia, setReelMedia] = useState<ValidatedReel | null>(null);
  const [reelPlaying, setReelPlaying] = useState(false);
  const [validatingReel, setValidatingReel] = useState(false);
  const [caption, setCaption] = useState('');
  const [audioTrack, setAudioTrack] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const postInputRef = useRef<HTMLInputElement | null>(null);
  const reelInputRef = useRef<HTMLInputElement | null>(null);
  const reelVideoRef = useRef<HTMLVideoElement | null>(null);
  const draftsRef = useRef<DraftMedia[]>([]);
  const reelRef = useRef<ValidatedReel | null>(null);

  draftsRef.current = draftMedia;
  reelRef.current = reelMedia;

  useEffect(() => {
    return () => {
      for (const item of draftsRef.current) URL.revokeObjectURL(item.previewUrl);
      if (reelRef.current) URL.revokeObjectURL(reelRef.current.previewUrl);
    };
  }, []);

  const clearError = () => {
    if (error) setError('');
  };

  const selectPostFiles = (event: ChangeEvent<HTMLInputElement>) => {
    clearError();
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (chosen.length === 0) return;

    const { accepted, error: selectionError } = validatePostFileSelection(chosen, draftMedia.length);
    if (selectionError) setError(selectionError);
    if (accepted.length > 0) {
      const additions = accepted.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        altText: '',
      }));
      setDraftMedia((prev) => [...prev, ...additions]);
    }
  };

  const removePostFile = (index: number) => {
    clearError();
    setDraftMedia((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const updateAltText = (index: number, altText: string) => {
    setDraftMedia((prev) => prev.map((item, idx) => (idx === index ? { ...item, altText } : item)));
  };

  const selectReelFile = async (event: ChangeEvent<HTMLInputElement>) => {
    clearError();
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const basicError = validateReelFileBasic(file);
    if (basicError) {
      setError(basicError);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setValidatingReel(true);
    try {
      const durationMs = await measureMp4DurationMs(previewUrl);
      setReelMedia((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return { file, previewUrl, durationMs };
      });
      setReelPlaying(false);
    } catch (err) {
      URL.revokeObjectURL(previewUrl);
      setError(err instanceof Error ? err.message : 'Unable to validate MP4 video.');
    } finally {
      setValidatingReel(false);
    }
  };

  const removeReelFile = () => {
    clearError();
    if (reelMedia) URL.revokeObjectURL(reelMedia.previewUrl);
    setReelMedia(null);
    setReelPlaying(false);
  };

  const toggleReelPlayback = () => {
    const video = reelVideoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      void video.play();
    } else {
      video.pause();
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (disabled || publishing || validatingReel) return;
    setError('');

    let scheduledIso: string | undefined;
    if (scheduledAt) {
      const parsed = new Date(scheduledAt);
      if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
        setError('Schedule time must be in the future.');
        return;
      }
      scheduledIso = parsed.toISOString();
    }

    if (mode === 'POST') {
      if (draftMedia.length === 0) {
        setError('Choose at least one photo or MP4 video to publish.');
        return;
      }
      setPublishing(true);
      setProgress(5);
      try {
        await socialApi.uploadAndPublish(
          draftMedia.map((item) => ({ file: item.file, altText: item.altText })),
          caption,
          { ...(scheduledIso ? { scheduledAt: scheduledIso } : {}), onProgress: setProgress },
        );
        for (const item of draftMedia) URL.revokeObjectURL(item.previewUrl);
        setDraftMedia([]);
        setCaption('');
        setScheduledAt('');
        setProgress(0);
        window.dispatchEvent(
          new CustomEvent(CONTENT_PUBLISHED_EVENT, { detail: { kind: 'POST', scheduled: Boolean(scheduledIso) } }),
        );
        onPublished?.({ kind: 'POST', scheduled: Boolean(scheduledIso) });
      } catch (err) {
        setError(formatApiError(err));
      } finally {
        setPublishing(false);
      }
      return;
    }

    if (!reelMedia) {
      setError('Choose an MP4 video (max 100 MB, 90 seconds) to publish.');
      return;
    }

    setPublishing(true);
    setProgress(5);
    try {
      await socialApi.uploadAndPublishReel(reelMedia.file, {
        caption,
        durationMs: reelMedia.durationMs,
        audioTrack,
        ...(scheduledIso ? { scheduledAt: scheduledIso } : {}),
        onProgress: setProgress,
      });
      URL.revokeObjectURL(reelMedia.previewUrl);
      setReelMedia(null);
      setReelPlaying(false);
      setCaption('');
      setAudioTrack('');
      setScheduledAt('');
      setProgress(0);
      window.dispatchEvent(
        new CustomEvent(CONTENT_PUBLISHED_EVENT, { detail: { kind: 'REEL', scheduled: Boolean(scheduledIso) } }),
      );
      onPublished?.({ kind: 'REEL', scheduled: Boolean(scheduledIso) });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setPublishing(false);
    }
  };

  const busy = publishing || validatingReel;

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {mode === 'POST' ? (
        <label className={styles.fieldGroup}>
          <span>Media (up to 10 images or MP4 videos)</span>
          <input
            ref={postInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4"
            multiple
            onChange={selectPostFiles}
            disabled={busy || disabled}
            className={styles.fileInput}
          />
          <span className={styles.hint}>{draftMedia.length}/{MAX_POST_FILES} selected</span>
        </label>
      ) : (
        <label className={styles.fieldGroup}>
          <span>Reel video (1 MP4 file, max 100 MB, max 90s)</span>
          <input
            ref={reelInputRef}
            type="file"
            accept="video/mp4,.mp4"
            onChange={(e) => void selectReelFile(e)}
            disabled={busy || disabled}
            className={styles.fileInput}
          />
        </label>
      )}

      {mode === 'POST' && draftMedia.length > 0 && (
        <ul className={styles.draftGrid}>
          {draftMedia.map((item, idx) => (
            <li key={`${item.file.name}-${idx}`} className={styles.draftItem}>
              {POST_IMAGE_TYPES.has(item.file.type) ? (
                <img src={item.previewUrl} alt={item.altText || item.file.name} className={styles.draftThumb} />
              ) : (
                <video src={item.previewUrl} muted playsInline className={styles.draftThumb} />
              )}
              <div className={styles.draftControls}>
                <small>{item.file.name} · {formatBytesMb(item.file.size)}</small>
                <input
                  value={item.altText}
                  onChange={(e) => updateAltText(idx, e.target.value)}
                  maxLength={500}
                  disabled={busy}
                  placeholder={`Alt text for item ${idx + 1} (optional)`}
                  className={styles.input}
                />
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={busy}
                aria-label={`Remove ${item.file.name}`}
                onClick={() => removePostFile(idx)}
              >
                ×
              </Button>
            </li>
          ))}
        </ul>
      )}

      {mode === 'REEL' && reelMedia && (
        <div className={styles.reelPreviewCard}>
          <div className={styles.reelVideoWrap}>
            <video
              ref={reelVideoRef}
              src={reelMedia.previewUrl}
              playsInline
              loop
              onPlay={() => setReelPlaying(true)}
              onPause={() => setReelPlaying(false)}
              onEnded={() => setReelPlaying(false)}
              className={styles.reelVideo}
            />
          </div>
          <div className={styles.reelMetaRow}>
            <div className={styles.reelControls}>
              <Button type="button" size="sm" variant="secondary" onClick={toggleReelPlayback}>
                {reelPlaying ? '⏸ Pause' : '▶ Play'}
              </Button>
              <span className={styles.hint}>
                {Math.round(reelMedia.durationMs / 1000)}s · {formatBytesMb(reelMedia.file.size)}
              </span>
            </div>
            <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={removeReelFile}>
              Remove
            </Button>
          </div>
        </div>
      )}

      <label className={styles.fieldGroup}>
        <span>Caption</span>
        <textarea
          value={caption}
          onChange={(e) => { clearError(); setCaption(e.target.value); }}
          maxLength={2200}
          disabled={busy || disabled}
          placeholder={tr('feed.captionPlaceholder')}
          className={styles.textarea}
        />
      </label>

      {mode === 'REEL' && (
        <label className={styles.fieldGroup}>
          <span>Audio track (optional)</span>
          <input
            value={audioTrack}
            onChange={(e) => { clearError(); setAudioTrack(e.target.value); }}
            maxLength={120}
            disabled={busy || disabled}
            placeholder="Original audio or track title"
            className={styles.input}
          />
        </label>
      )}

      <label className={styles.fieldGroup}>
        <span>Schedule (optional)</span>
        <input
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => { clearError(); setScheduledAt(e.target.value); }}
          disabled={busy || disabled}
          className={styles.input}
        />
      </label>

      {publishing && (
        <div className={styles.progressWrap} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
          <span className={styles.progressLabel}>Uploading… {progress}%</span>
        </div>
      )}

      {error && <p className={styles.error} role="alert">{error}</p>}

      <div className={styles.footerRow}>
        <Button type="submit" loading={publishing} disabled={busy || disabled}>
          {scheduledAt ? tr('feed.schedule') : tr('feed.publish')}
        </Button>
      </div>
    </form>
  );
}
