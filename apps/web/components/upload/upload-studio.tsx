'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import type { StoryAudience } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import {
  CONTENT_PUBLISHED_EVENT,
  measureMp4DurationMs,
  validatePostFileSelection,
  validateReelDurationMs,
  validateReelFileBasic,
} from '../post-composer-media';
import { UploadDetailsStep } from './upload-details-step';
import { UploadDropzone } from './upload-dropzone';
import { UploadEditorStep } from './upload-editor-step';
import {
  clearUploadDraft,
  createInitialSlideState,
  loadUploadDraft,
  renderTextStoryImage,
  saveUploadDraft,
  type UploadDraftMeta,
  type UploadMode,
  type UploadSlideState,
} from './upload-pipeline';
import { UploadProgressView, type UploadItemProgress } from './upload-progress-view';
import s from './upload-studio.module.css';
import { publishStudioUpload } from './upload-submit';

type StudioStep = 'select' | 'edit' | 'details' | 'publishing' | 'done';

interface UploadStudioProps {
  initialMode?: UploadMode | null;
  onDirtyChange?: (dirty: boolean) => void;
  onClose?: () => void;
}

export function UploadStudio({ initialMode = null, onDirtyChange, onClose }: UploadStudioProps) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [mode, setMode] = useState<UploadMode>(initialMode ?? 'POST');
  const [step, setStep] = useState<StudioStep>('select');
  const [slides, setSlides] = useState<UploadSlideState[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [audioTrack, setAudioTrack] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [hideLikeCount, setHideLikeCount] = useState(false);
  const [commentsDisabled, setCommentsDisabled] = useState(false);
  const [storyAudience, setStoryAudience] = useState<StoryAudience>('FOLLOWERS');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptionsText, setPollOptionsText] = useState('Yes, No');
  const [qaPrompt, setQaPrompt] = useState('');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<UploadDraftMeta | null>(null);
  const [progressItems, setProgressItems] = useState<UploadItemProgress[]>([]);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const uploadedIdsRef = useRef<Record<string, string>>({});
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    setDraft(loadUploadDraft());
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      urlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    onDirtyChange?.((step === 'edit' || step === 'details') && slides.length > 0);
  }, [step, slides.length, onDirtyChange]);

  const buildSlide = async (file: File, targetMode: UploadMode): Promise<UploadSlideState> => {
    const url = URL.createObjectURL(file);
    urlsRef.current.push(url);
    let durationMs = 15_000;
    if (file.type.startsWith('video/')) {
      const measured = await measureMp4DurationMs(url).catch(() => null);
      if (measured && measured > 0) durationMs = measured;
    }
    return createInitialSlideState(file, url, targetMode, durationMs);
  };

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    setError('');

    if (mode === 'REEL') {
      const first = files[0];
      if (!first) return;
      const errMsg = validateReelFileBasic(first);
      if (errMsg) return setError(errMsg);
      const probeUrl = URL.createObjectURL(first);
      let durationErr: string | null = null;
      try {
        const duration = await measureMp4DurationMs(probeUrl);
        durationErr = validateReelDurationMs(duration);
      } catch {
        durationErr = null;
      } finally {
        URL.revokeObjectURL(probeUrl);
      }
      if (durationErr) return setError(durationErr);
      const nextSlide = await buildSlide(first, 'REEL');
      setSlides([nextSlide]);
      setActiveIndex(0);
      setStep('edit');
      return;
    }

    const selection = validatePostFileSelection(files, slides.length);
    if (selection.error) {
      setError(selection.error);
      if (selection.accepted.length === 0) return;
    }
    const created = await Promise.all(selection.accepted.map((f) => buildSlide(f, mode)));
    if (created.length === 0) return;
    setSlides((prev) => [...prev, ...created]);
    if (step === 'select') {
      setActiveIndex(0);
      setStep('edit');
    }
  };

  const handleCreateTextStory = async (text: string, gradientId: string) => {
    const file = await renderTextStoryImage(text, gradientId);
    const slide = await buildSlide(file, 'STORY');
    setMode('STORY');
    setSlides([slide]);
    setActiveIndex(0);
    setStep('details');
  };

  const updateSlide = (idx: number, patch: Partial<UploadSlideState>) => {
    setSlides((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const moveSlide = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      if (!moved) return prev;
      next.splice(toIdx, 0, moved);
      return next;
    });
    setActiveIndex(toIdx);
  };

  const removeSlide = (idx: number) => {
    setSlides((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length === 0) setStep('select');
      return next;
    });
    setActiveIndex((prevIdx) => Math.max(0, prevIdx - (idx <= prevIdx ? 1 : 0)));
  };

  const runPublish = async (retryOnlyId?: string) => {
    setError('');
    setStep('publishing');
    setProgressItems((prev) =>
      retryOnlyId && prev.length > 0
        ? prev.map((it) => (it.id === retryOnlyId ? { ...it, status: 'uploading', percent: 10, error: '' } : it))
        : slides.map((sl, idx) => ({
            id: sl.id,
            label: sl.file.name || `Slide ${idx + 1}`,
            percent: uploadedIdsRef.current[sl.id] ? 100 : 0,
            status: uploadedIdsRef.current[sl.id] ? 'done' : 'uploading',
          })),
    );

    try {
      const outcome = await publishStudioUpload({
        mode,
        slides,
        uploadedIds: uploadedIdsRef.current,
        caption,
        location,
        audioTrack,
        scheduledAt,
        hideLikeCount,
        commentsDisabled,
        storyAudience,
        pollQuestion,
        pollOptionsText,
        qaPrompt,
        onProgressUpdate: setProgressItems,
      });
      if (outcome.uploadErrors.length > 0) {
        setError(outcome.uploadErrors[0] ?? 'Upload failed');
        return;
      }
      setPublishedId(outcome.publishedId);
      setDraft(null);
      setStep('done');
      onDirtyChange?.(false);
      window.dispatchEvent(
        new CustomEvent(CONTENT_PUBLISHED_EVENT, { detail: { kind: mode, scheduled: outcome.scheduled } }),
      );
    } catch (err) {
      setError(formatApiError(err));
    }
  };

  const resetAll = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    uploadedIdsRef.current = {};
    setSlides([]);
    setActiveIndex(0);
    setCaption('');
    setLocation('');
    setAudioTrack('');
    setScheduledAt('');
    setHideLikeCount(false);
    setCommentsDisabled(false);
    setPollQuestion('');
    setQaPrompt('');
    setError('');
    setProgressItems([]);
    setPublishedId(null);
    setStep('select');
  };

  return (
    <div className={s.studioWrap}>
      {(step === 'edit' || step === 'details') && (
        <div className={s.studioHeader}>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setStep(step === 'details' ? 'edit' : 'select')}
          >
            {tr('upload.back')}
          </Button>
          <span className={s.studioStepTitle}>
            {step === 'edit' ? tr('upload.filters') : tr('upload.captionLabel')}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                saveUploadDraft({
                  mode,
                  caption,
                  location,
                  audioTrack,
                  hideLikeCount,
                  commentsDisabled,
                  storyAudience,
                  updatedAt: new Date().toISOString(),
                });
                setDraft(loadUploadDraft());
                addToast('info', tr('upload.draftSavedToast'));
              }}
            >
              {tr('upload.saveDraftBtn')}
            </Button>
            {step === 'edit' ? (
              <Button type="button" size="sm" variant="primary" onClick={() => setStep('details')}>
                {tr('upload.next')}
              </Button>
            ) : (
              <Button type="button" size="sm" variant="primary" onClick={() => void runPublish()}>
                {tr('feed.publish')}
              </Button>
            )}
          </div>
        </div>
      )}

      {step === 'select' && (
        <UploadDropzone
          mode={mode}
          draft={draft}
          error={error}
          onChangeMode={setMode}
          onSelectFiles={handleFilesSelected}
          onCreateTextStory={handleCreateTextStory}
          onResumeDraft={() => {
            if (!draft) return;
            setMode(draft.mode);
            setCaption(draft.caption);
            setLocation(draft.location);
            setAudioTrack(draft.audioTrack);
            setHideLikeCount(draft.hideLikeCount);
            setCommentsDisabled(draft.commentsDisabled);
            setStoryAudience(draft.storyAudience);
            setDraft(null);
          }}
          onDiscardDraft={() => {
            clearUploadDraft();
            setDraft(null);
          }}
        />
      )}

      {step === 'edit' && (
        <UploadEditorStep
          mode={mode}
          slides={slides}
          activeIndex={activeIndex}
          onSelectSlide={setActiveIndex}
          onUpdateSlide={updateSlide}
          onAddSlides={handleFilesSelected}
          onMoveSlide={moveSlide}
          onRemoveSlide={removeSlide}
        />
      )}

      {step === 'details' && (
        <UploadDetailsStep
          mode={mode}
          slides={slides}
          activeIndex={activeIndex}
          caption={caption}
          location={location}
          audioTrack={audioTrack}
          scheduledAt={scheduledAt}
          hideLikeCount={hideLikeCount}
          commentsDisabled={commentsDisabled}
          storyAudience={storyAudience}
          pollQuestion={pollQuestion}
          pollOptionsText={pollOptionsText}
          qaPrompt={qaPrompt}
          onSelectSlide={setActiveIndex}
          onUpdateSlide={updateSlide}
          onChangeCaption={setCaption}
          onChangeLocation={setLocation}
          onChangeAudioTrack={setAudioTrack}
          onChangeScheduledAt={setScheduledAt}
          onChangeHideLikeCount={setHideLikeCount}
          onChangeCommentsDisabled={setCommentsDisabled}
          onChangeStoryAudience={setStoryAudience}
          onChangePollQuestion={setPollQuestion}
          onChangePollOptionsText={setPollOptionsText}
          onChangeQaPrompt={setQaPrompt}
        />
      )}

      {(step === 'publishing' || step === 'done') && (
        <UploadProgressView
          mode={mode}
          done={step === 'done'}
          publishedId={publishedId}
          scheduled={Boolean(scheduledAt)}
          items={progressItems}
          globalError={error}
          onRetryItem={(id) => void runPublish(id)}
          onCreateAnother={resetAll}
          {...(onClose ? { onClose } : {})}
        />
      )}
    </div>
  );
}
