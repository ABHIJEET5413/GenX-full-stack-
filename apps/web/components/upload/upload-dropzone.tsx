'use client';

import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Clapperboard, Film, ImagePlus, Sparkles, Type } from 'lucide-react';
import { Button } from '@genx/ui-kit';
import { useLocale } from '../app-providers';
import {
  TEXT_STORY_GRADIENTS,
  type UploadDraftMeta,
  type UploadMode,
} from './upload-pipeline';
import s from './upload-studio.module.css';

interface UploadDropzoneProps {
  mode: UploadMode;
  draft: UploadDraftMeta | null;
  error: string;
  onChangeMode: (next: UploadMode) => void;
  onSelectFiles: (files: FileList | File[]) => void;
  onCreateTextStory: (text: string, gradientId: string) => Promise<void>;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
}

export function UploadDropzone({
  mode,
  draft,
  error,
  onChangeMode,
  onSelectFiles,
  onCreateTextStory,
  onResumeDraft,
  onDiscardDraft,
}: UploadDropzoneProps) {
  const { tr } = useLocale();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [textStoryOpen, setTextStoryOpen] = useState(false);
  const [storyText, setStoryText] = useState('');
  const [gradientId, setGradientId] = useState<string>(TEXT_STORY_GRADIENTS[0]?.id ?? 'obsidian');
  const [generatingStory, setGeneratingStory] = useState(false);

  const accept =
    mode === 'REEL'
      ? 'video/mp4,video/quicktime'
      : 'image/jpeg,image/png,image/webp,video/mp4,video/quicktime';

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onSelectFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onSelectFiles(e.target.files);
    }
    e.target.value = '';
  };

  const activeGradient =
    TEXT_STORY_GRADIENTS.find((g) => g.id === gradientId) ?? TEXT_STORY_GRADIENTS[0]!;

  return (
    <div className={s.studioWrap}>
      <div className={s.modeBar} role="tablist" aria-label={tr('upload.chooseType')}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'POST'}
          className={`${s.modeBtn} ${mode === 'POST' ? s.modeBtnActive : ''}`}
          onClick={() => {
            setTextStoryOpen(false);
            onChangeMode('POST');
          }}
        >
          <ImagePlus size={15} strokeWidth={1.85} />
          <span>{tr('upload.postTitle')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'REEL'}
          className={`${s.modeBtn} ${mode === 'REEL' ? s.modeBtnActive : ''}`}
          onClick={() => {
            setTextStoryOpen(false);
            onChangeMode('REEL');
          }}
        >
          <Clapperboard size={15} strokeWidth={1.85} />
          <span>{tr('upload.reelTitle')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'STORY'}
          className={`${s.modeBtn} ${mode === 'STORY' ? s.modeBtnActive : ''}`}
          onClick={() => onChangeMode('STORY')}
        >
          <Sparkles size={15} strokeWidth={1.85} />
          <span>{tr('upload.storyTitle')}</span>
        </button>
      </div>

      {draft && (
        <div className={s.draftBanner} data-testid="upload-draft-banner">
          <div>
            <strong>{tr('upload.resumeDraftTitle')}</strong>
            {draft.caption ? ` — "${draft.caption.slice(0, 42)}${draft.caption.length > 42 ? '…' : ''}"` : ''}
          </div>
          <div className={s.draftActions}>
            <Button type="button" size="sm" variant="primary" onClick={onResumeDraft}>
              {tr('upload.resumeDraftBtn')}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onDiscardDraft}>
              {tr('upload.discardDraftBtn')}
            </Button>
          </div>
        </div>
      )}

      {mode === 'STORY' && textStoryOpen ? (
        <div className={s.textStoryCard}>
          <div
            className={s.textStoryPreview}
            style={{ background: activeGradient.css, color: activeGradient.ink }}
          >
            {storyText.trim() || 'Write something memorable…'}
          </div>
          <div className={s.textStoryControls}>
            <span className={s.sectionLabel}>{tr('upload.createTextStory')}</span>
            <textarea
              className={s.textarea}
              maxLength={280}
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder="Share a quick thought, announcement, or quote..."
              aria-label={tr('upload.createTextStory')}
            />
            <div className={s.gradientRow} role="radiogroup" aria-label="Background style">
              {TEXT_STORY_GRADIENTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={gradientId === item.id}
                  aria-label={item.label}
                  className={`${s.swatch} ${gradientId === item.id ? s.swatchActive : ''}`}
                  style={{ background: item.css }}
                  onClick={() => setGradientId(item.id)}
                />
              ))}
            </div>
            <div className={s.dropActions} style={{ justifyContent: 'flex-start' }}>
              <Button
                type="button"
                variant="primary"
                disabled={!storyText.trim() || generatingStory}
                loading={generatingStory}
                onClick={async () => {
                  setGeneratingStory(true);
                  try {
                    await onCreateTextStory(storyText, gradientId);
                  } finally {
                    setGeneratingStory(false);
                  }
                }}
              >
                {tr('upload.next')}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setTextStoryOpen(false)}>
                {tr('upload.back')}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`${s.dropzone} ${dragging ? s.dropzoneActive : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span className={s.dropIcon} aria-hidden="true">
            {mode === 'REEL' ? <Film size={26} /> : <ImagePlus size={26} />}
          </span>
          <p className={s.dropTitle}>{tr('upload.dropPrompt')}</p>
          <p className={s.dropHint}>
            {mode === 'POST'
              ? tr('upload.postDesc')
              : mode === 'REEL'
                ? tr('upload.reelDesc')
                : tr('upload.storyDesc')}
          </p>
          <div className={s.dropActions}>
            <Button type="button" variant="primary" onClick={() => inputRef.current?.click()}>
              {tr('upload.selectFromDevice')}
            </Button>
            {mode === 'STORY' && (
              <Button type="button" variant="secondary" onClick={() => setTextStoryOpen(true)}>
                <Type size={15} style={{ marginRight: 6 }} />
                {tr('upload.createTextStory')}
              </Button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            data-testid="upload-file-input"
            multiple={mode !== 'REEL'}
            accept={accept}
            onChange={handleFileChange}
            hidden
          />
        </div>
      )}

      {error && <p className={s.errorMsg}>{error}</p>}
    </div>
  );
}
