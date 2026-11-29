'use client';

import { useState, type MouseEvent } from 'react';
import { Button, Switch } from '@genx/ui-kit';
import type { PostTaggedUser, StoryAudience } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import {
  buildCssFilter,
  getAspectRatioNumeric,
  type UploadMode,
  type UploadSlideState,
} from './upload-pipeline';
import { useCaptionAutocomplete } from './use-caption-autocomplete';
import s from './upload-studio.module.css';

const QUICK_EMOJIS = ['✨', '❤️', '🔥', '🙌', '📸', '🖤'] as const;

interface UploadDetailsStepProps {
  mode: UploadMode;
  slides: UploadSlideState[];
  activeIndex: number;
  caption: string;
  location: string;
  audioTrack: string;
  scheduledAt: string;
  hideLikeCount: boolean;
  commentsDisabled: boolean;
  storyAudience: StoryAudience;
  pollQuestion: string;
  pollOptionsText: string;
  qaPrompt: string;
  onSelectSlide: (idx: number) => void;
  onUpdateSlide: (idx: number, patch: Partial<UploadSlideState>) => void;
  onChangeCaption: (val: string) => void;
  onChangeLocation: (val: string) => void;
  onChangeAudioTrack: (val: string) => void;
  onChangeScheduledAt: (val: string) => void;
  onChangeHideLikeCount: (val: boolean) => void;
  onChangeCommentsDisabled: (val: boolean) => void;
  onChangeStoryAudience: (val: StoryAudience) => void;
  onChangePollQuestion: (val: string) => void;
  onChangePollOptionsText: (val: string) => void;
  onChangeQaPrompt: (val: string) => void;
}

export function UploadDetailsStep(props: UploadDetailsStepProps) {
  const {
    mode,
    slides,
    activeIndex,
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
    onSelectSlide,
    onUpdateSlide,
    onChangeCaption,
    onChangeLocation,
    onChangeAudioTrack,
    onChangeScheduledAt,
    onChangeHideLikeCount,
    onChangeCommentsDisabled,
    onChangeStoryAudience,
    onChangePollQuestion,
    onChangePollOptionsText,
    onChangeQaPrompt,
  } = props;
  const { tr } = useLocale();
  const current = slides[activeIndex] ?? slides[0];
  const [pendingTagPoint, setPendingTagPoint] = useState<{ x: number; y: number } | null>(null);
  const [tagInput, setTagInput] = useState('');
  const { suggestions, applySuggestion } = useCaptionAutocomplete(caption);

  if (!current) return null;
  const cssFilter = buildCssFilter(current.filterName, current.adjustments);
  const currentRatio = getAspectRatioNumeric(current.aspect);

  const handleStageClick = (e: MouseEvent<HTMLDivElement>) => {
    if (mode !== 'POST' || current.kind !== 'image') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 1000;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 1000;
    setPendingTagPoint({ x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) });
    setTagInput('');
  };

  const commitTag = () => {
    const clean = tagInput.trim().replace(/^@/, '');
    if (!clean || !pendingTagPoint) return;
    const nextTag: PostTaggedUser = { username: clean, x: pendingTagPoint.x, y: pendingTagPoint.y };
    const filtered = current.taggedUsers.filter((t) => t.username.toLowerCase() !== clean.toLowerCase());
    onUpdateSlide(activeIndex, { taggedUsers: [...filtered, nextTag].slice(0, 20) });
    setPendingTagPoint(null);
    setTagInput('');
  };

  return (
    <div className={s.splitGrid}>
      <div className={s.stageCol}>
        <div
          className={s.stageFrame}
          onClick={handleStageClick}
          style={mode === 'POST' && current.kind === 'image' ? { cursor: 'crosshair' } : undefined}
        >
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
                muted
                controls
                playsInline
                className={s.stageVideo}
                poster={current.coverPreviewUrl ?? undefined}
              />
            ) : (
              <img
                src={current.previewUrl}
                alt={current.altText || 'Upload preview'}
                className={s.stageImage}
                style={{
                  filter: cssFilter === 'none' ? undefined : cssFilter,
                  transform: `scale(${current.zoom})`,
                }}
              />
            )}
            {current.taggedUsers.map((tag) => (
              <span
                key={tag.username}
                className={s.tagPin}
                style={{ left: `${tag.x * 100}%`, top: `${tag.y * 100}%` }}
                onClick={(ev) => ev.stopPropagation()}
              >
                @{tag.username}
                <button
                  type="button"
                  className={s.tagPinRemove}
                  aria-label={`Remove @${tag.username}`}
                  onClick={() =>
                    onUpdateSlide(activeIndex, {
                      taggedUsers: current.taggedUsers.filter((t) => t.username !== tag.username),
                    })
                  }
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          {mode === 'POST' && current.kind === 'image' && (
            <span className={s.stageTagHint}>{tr('upload.tagPeopleHint')}</span>
          )}
        </div>

        {pendingTagPoint && (
          <div className={s.sectionBox}>
            <span className={s.sectionLabel}>{tr('upload.tagPeople')}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className={s.textInput}
                value={tagInput}
                placeholder={tr('upload.tagUsernamePlaceholder')}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitTag();
                  }
                }}
              />
              <Button type="button" size="sm" variant="primary" onClick={commitTag}>
                Add
              </Button>
            </div>
          </div>
        )}

        {slides.length > 1 && (
          <div className={s.thumbStrip}>
            {slides.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                className={`${s.thumbItem} ${idx === activeIndex ? s.thumbItemActive : ''}`}
                onClick={() => onSelectSlide(idx)}
              >
                {sl.kind === 'video' ? (
                  <video src={sl.previewUrl} muted className={s.thumbImg} />
                ) : (
                  <img src={sl.previewUrl} alt="" className={s.thumbImg} />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={s.controlCol}>
        {mode !== 'STORY' ? (
          <div className={s.sectionBox}>
            <span className={s.sectionLabel}>{tr('upload.captionLabel')}</span>
            <textarea
              className={s.textarea}
              maxLength={2200}
              value={caption}
              aria-label={tr('upload.captionLabel')}
              placeholder={tr('feed.captionPlaceholder')}
              onChange={(e) => onChangeCaption(e.target.value)}
            />
            <div className={s.captionMetaRow}>
              <div className={s.emojiStrip}>
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    className={s.emojiBtn}
                    onClick={() => onChangeCaption(`${caption}${em}`)}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <span>{caption.length}/2200</span>
            </div>
            {suggestions.length > 0 && (
              <div className={s.autocompleteBox} role="listbox">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={s.autocompleteItem}
                    onClick={() => applySuggestion(item.label, onChangeCaption)}
                  >
                    <span>{item.label}</span>
                    {item.sub && <span style={{ color: 'var(--muted)' }}>{item.sub}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className={s.sectionBox}>
            <span className={s.sectionLabel}>{tr('upload.audience')}</span>
            <select
              className={s.selectInput}
              aria-label={tr('upload.audience')}
              value={storyAudience}
              onChange={(e) => onChangeStoryAudience(e.target.value as StoryAudience)}
            >
              <option value="FOLLOWERS">Followers</option>
              <option value="CLOSE_FRIENDS">Close Friends</option>
              <option value="PUBLIC">Everyone</option>
            </select>
            <input
              className={s.textInput}
              value={pollQuestion}
              maxLength={120}
              placeholder={tr('upload.pollQuestionPlaceholder')}
              onChange={(e) => onChangePollQuestion(e.target.value)}
            />
            {pollQuestion.trim().length > 0 && (
              <input
                className={s.textInput}
                value={pollOptionsText}
                placeholder="Options comma-separated (e.g. Yes, No)"
                onChange={(e) => onChangePollOptionsText(e.target.value)}
              />
            )}
            <input
              className={s.textInput}
              value={qaPrompt}
              maxLength={120}
              placeholder={tr('upload.qaPromptPlaceholder')}
              onChange={(e) => onChangeQaPrompt(e.target.value)}
            />
          </div>
        )}

        {mode === 'POST' && (
          <>
            <div className={s.sectionBox}>
              <span className={s.sectionLabel}>{tr('upload.accessibility')}</span>
              <input
                className={s.textInput}
                value={location}
                maxLength={120}
                placeholder={tr('upload.locationPlaceholder')}
                onChange={(e) => onChangeLocation(e.target.value)}
              />
              {current.kind === 'image' && (
                <input
                  className={s.textInput}
                  value={current.altText}
                  maxLength={500}
                  placeholder={tr('upload.altTextPlaceholder')}
                  onChange={(e) => onUpdateSlide(activeIndex, { altText: e.target.value })}
                />
              )}
            </div>

            <div className={s.sectionBox}>
              <span className={s.sectionLabel}>{tr('upload.advancedSettings')}</span>
              <Switch
                checked={hideLikeCount}
                onChange={onChangeHideLikeCount}
                label={tr('upload.hideLikeCount')}
                description={tr('upload.hideLikeCountDesc')}
              />
              <Switch
                checked={commentsDisabled}
                onChange={onChangeCommentsDisabled}
                label={tr('upload.turnOffCommenting')}
                description={tr('upload.turnOffCommentingDesc')}
              />
              <input
                type="datetime-local"
                className={s.textInput}
                value={scheduledAt}
                aria-label={tr('feed.schedule')}
                onChange={(e) => onChangeScheduledAt(e.target.value)}
              />
            </div>
          </>
        )}

        {mode === 'REEL' && (
          <div className={s.sectionBox}>
            <span className={s.sectionLabel}>{tr('upload.advancedSettings')}</span>
            <input
              className={s.textInput}
              value={audioTrack}
              maxLength={120}
              placeholder="Original audio or track title"
              onChange={(e) => onChangeAudioTrack(e.target.value)}
            />
            <input
              type="datetime-local"
              className={s.textInput}
              value={scheduledAt}
              aria-label={tr('feed.schedule')}
              onChange={(e) => onChangeScheduledAt(e.target.value)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
