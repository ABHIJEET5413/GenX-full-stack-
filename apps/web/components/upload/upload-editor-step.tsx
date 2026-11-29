'use client';

import { useRef, type ChangeEvent } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { Button } from '@genx/ui-kit';
import { useLocale } from '../app-providers';
import {
  FILTER_PRESETS,
  buildCssFilter,
  captureVideoCoverFrame,
  getAspectRatioNumeric,
  type AspectPreset,
  type ImageAdjustments,
  type UploadMode,
  type UploadSlideState,
} from './upload-pipeline';
import s from './upload-studio.module.css';

const ASPECT_OPTIONS: readonly { id: AspectPreset; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: '1:1', label: '1:1' },
  { id: '4:5', label: '4:5' },
  { id: '1.91:1', label: '1.91:1' },
  { id: '9:16', label: '9:16' },
];

interface UploadEditorStepProps {
  mode: UploadMode;
  slides: UploadSlideState[];
  activeIndex: number;
  onSelectSlide: (idx: number) => void;
  onUpdateSlide: (idx: number, patch: Partial<UploadSlideState>) => void;
  onAddSlides: (files: FileList | File[]) => void;
  onMoveSlide: (fromIdx: number, toIdx: number) => void;
  onRemoveSlide: (idx: number) => void;
}

export function UploadEditorStep({
  mode,
  slides,
  activeIndex,
  onSelectSlide,
  onUpdateSlide,
  onAddSlides,
  onMoveSlide,
  onRemoveSlide,
}: UploadEditorStepProps) {
  const { tr } = useLocale();
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const current = slides[activeIndex] ?? slides[0];
  if (!current) return null;

  const currentRatio = getAspectRatioNumeric(current.aspect);
  const cssFilter = buildCssFilter(current.filterName, current.adjustments);
  const canMulti = mode !== 'REEL' && slides.length < 10;

  const updateAdj = (key: keyof ImageAdjustments, value: number) => {
    onUpdateSlide(activeIndex, {
      adjustments: { ...current.adjustments, [key]: value },
    });
  };

  const handleAddFiles = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddSlides(e.target.files);
    }
    e.target.value = '';
  };

  return (
    <div className={s.splitGrid}>
      <div className={s.stageCol}>
        <div className={s.stageFrame}>
          <div
            className={s.stageMediaWrap}
            style={
              currentRatio
                ? { aspectRatio: `${currentRatio}`, width: 'auto', height: '100%', maxWidth: '100%' }
                : undefined
            }
          >
            {current.kind === 'video' ? (
              <video
                src={current.previewUrl}
                controls
                playsInline
                muted
                className={s.stageVideo}
                poster={current.coverPreviewUrl ?? undefined}
              />
            ) : (
              <img
                src={current.previewUrl}
                alt={current.altText || 'Preview'}
                className={s.stageImage}
                style={{
                  filter: cssFilter === 'none' ? undefined : cssFilter,
                  transform: `scale(${current.zoom})`,
                }}
              />
            )}
          </div>
        </div>

        {mode !== 'REEL' && (
          <>
            <div className={s.thumbStrip}>
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  className={`${s.thumbItem} ${idx === activeIndex ? s.thumbItemActive : ''}`}
                  onClick={() => onSelectSlide(idx)}
                >
                  {slide.kind === 'video' ? (
                    <video src={slide.previewUrl} muted className={s.thumbImg} />
                  ) : (
                    <img src={slide.previewUrl} alt="" className={s.thumbImg} />
                  )}
                </button>
              ))}
              {canMulti && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => addInputRef.current?.click()}
                  aria-label="Add slide"
                >
                  <Plus size={14} />
                </Button>
              )}
              <input
                ref={addInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
                onChange={handleAddFiles}
                hidden
              />
            </div>
            {slides.length > 1 && (
              <div className={s.thumbControls}>
                <button
                  type="button"
                  className={s.smallChipBtn}
                  disabled={activeIndex <= 0}
                  onClick={() => onMoveSlide(activeIndex, activeIndex - 1)}
                >
                  <ArrowLeft size={12} /> Move
                </button>
                <button
                  type="button"
                  className={s.smallChipBtn}
                  disabled={activeIndex >= slides.length - 1}
                  onClick={() => onMoveSlide(activeIndex, activeIndex + 1)}
                >
                  Move <ArrowRight size={12} />
                </button>
                <button
                  type="button"
                  className={s.smallChipBtn}
                  onClick={() => onRemoveSlide(activeIndex)}
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className={s.controlCol}>
        {current.kind === 'image' ? (
          <>
            <div className={s.sectionBox}>
              <span className={s.sectionLabel}>{tr('upload.cropAspect')}</span>
              <div className={s.thumbControls}>
                {ASPECT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${s.smallChipBtn} ${current.aspect === opt.id ? s.smallChipBtnActive : ''}`}
                    onClick={() => onUpdateSlide(activeIndex, { aspect: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className={s.sliderRow}>
                <span>{tr('upload.zoom')}</span>
                <input
                  type="range"
                  min={1}
                  max={2}
                  step={0.05}
                  value={current.zoom}
                  aria-label={tr('upload.zoom')}
                  onChange={(e) => onUpdateSlide(activeIndex, { zoom: Number(e.target.value) })}
                />
                <span className={s.sliderValue}>{current.zoom.toFixed(1)}x</span>
              </div>
            </div>

            <div className={s.sectionBox}>
              <span className={s.sectionLabel}>{tr('upload.filters')}</span>
              <div className={s.filterGrid}>
                {FILTER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`${s.filterCard} ${current.filterName === preset.id ? s.filterCardActive : ''}`}
                    onClick={() => onUpdateSlide(activeIndex, { filterName: preset.id })}
                  >
                    <div className={s.filterPreview}>
                      <img
                        src={current.previewUrl}
                        alt={preset.label}
                        style={{ filter: preset.cssFilter === 'none' ? undefined : preset.cssFilter }}
                      />
                    </div>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={s.sectionBox}>
              <span className={s.sectionLabel}>{tr('upload.adjustments')}</span>
              <div className={s.sliderRow}>
                <span>{tr('upload.brightness')}</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  value={current.adjustments.brightness}
                  onChange={(e) => updateAdj('brightness', Number(e.target.value))}
                />
                <span className={s.sliderValue}>{current.adjustments.brightness}</span>
              </div>
              <div className={s.sliderRow}>
                <span>{tr('upload.contrast')}</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  value={current.adjustments.contrast}
                  onChange={(e) => updateAdj('contrast', Number(e.target.value))}
                />
                <span className={s.sliderValue}>{current.adjustments.contrast}</span>
              </div>
              <div className={s.sliderRow}>
                <span>{tr('upload.saturation')}</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  value={current.adjustments.saturation}
                  onChange={(e) => updateAdj('saturation', Number(e.target.value))}
                />
                <span className={s.sliderValue}>{current.adjustments.saturation}</span>
              </div>
              <div className={s.sliderRow}>
                <span>{tr('upload.warmth')}</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  value={current.adjustments.warmth}
                  onChange={(e) => updateAdj('warmth', Number(e.target.value))}
                />
                <span className={s.sliderValue}>{current.adjustments.warmth}</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.sectionBox}>
            <span className={s.sectionLabel}>{tr('upload.trimVideo')}</span>
            <div className={s.sliderRow}>
              <span>{tr('upload.trimStart')}</span>
              <input
                type="range"
                min={0}
                max={Math.max(1000, current.durationMs - 1000)}
                step={500}
                value={current.trimStartMs}
                onChange={(e) => {
                  const nextStart = Number(e.target.value);
                  onUpdateSlide(activeIndex, {
                    trimStartMs: nextStart,
                    trimEndMs: Math.max(nextStart + 1000, current.trimEndMs),
                  });
                }}
              />
              <span className={s.sliderValue}>{(current.trimStartMs / 1000).toFixed(1)}s</span>
            </div>
            <div className={s.sliderRow}>
              <span>{tr('upload.trimEnd')}</span>
              <input
                type="range"
                min={Math.min(current.durationMs, current.trimStartMs + 1000)}
                max={Math.max(1000, current.durationMs)}
                step={500}
                value={current.trimEndMs}
                onChange={(e) => onUpdateSlide(activeIndex, { trimEndMs: Number(e.target.value) })}
              />
              <span className={s.sliderValue}>{(current.trimEndMs / 1000).toFixed(1)}s</span>
            </div>
            <span className={s.sectionLabel} style={{ marginTop: 6 }}>{tr('upload.coverFrame')}</span>
            <div className={s.sliderRow}>
              <span>Frame</span>
              <input
                type="range"
                min={current.trimStartMs}
                max={Math.max(current.trimStartMs + 500, current.trimEndMs)}
                step={250}
                value={current.coverFrameMs}
                onChange={async (e) => {
                  const frameMs = Number(e.target.value);
                  onUpdateSlide(activeIndex, { coverFrameMs: frameMs });
                  const coverUrl = await captureVideoCoverFrame(current.file, frameMs);
                  if (coverUrl) {
                    onUpdateSlide(activeIndex, { coverPreviewUrl: coverUrl });
                  }
                }}
              />
              <span className={s.sliderValue}>{(current.coverFrameMs / 1000).toFixed(1)}s</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
