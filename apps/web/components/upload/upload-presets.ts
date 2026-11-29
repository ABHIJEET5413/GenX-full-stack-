import type { PostTaggedUser, StoryAudience } from '../../lib/social-types';

export type UploadMode = 'POST' | 'REEL' | 'STORY';
export type AspectPreset = 'original' | '1:1' | '4:5' | '1.91:1' | '9:16';

export type ImageAdjustments = {
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
};

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
};

export type FilterPreset = {
  id: string;
  label: string;
  cssFilter: string;
};

export const FILTER_PRESETS: readonly FilterPreset[] = [
  { id: 'original', label: 'Original', cssFilter: 'none' },
  { id: 'obsidian', label: 'Obsidian', cssFilter: 'contrast(1.12) saturate(0.9) brightness(0.95)' },
  { id: 'alabaster', label: 'Alabaster', cssFilter: 'brightness(1.07) contrast(0.95) saturate(0.88)' },
  { id: 'kyoto', label: 'Kyoto', cssFilter: 'sepia(0.18) saturate(1.18) contrast(1.04)' },
  { id: 'mono', label: 'Mono', cssFilter: 'grayscale(1) contrast(1.15)' },
  { id: 'fade', label: 'Fade', cssFilter: 'contrast(0.86) brightness(1.06) saturate(0.82)' },
  { id: 'vivid', label: 'Vivid', cssFilter: 'saturate(1.32) contrast(1.08)' },
] as const;

export type TextStoryGradient = {
  id: string;
  label: string;
  css: string;
  from: string;
  to: string;
  ink: string;
};

export const TEXT_STORY_GRADIENTS: readonly TextStoryGradient[] = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    css: 'linear-gradient(155deg, #0d1014 0%, #1d242c 55%, #090b0e 100%)',
    from: '#0d1014',
    to: '#090b0e',
    ink: '#f5f2eb',
  },
  {
    id: 'alabaster',
    label: 'Alabaster',
    css: 'linear-gradient(155deg, #f4efe6 0%, #e5dccd 60%, #d5c7b2 100%)',
    from: '#f4efe6',
    to: '#d5c7b2',
    ink: '#15171a',
  },
  {
    id: 'saffron',
    label: 'Saffron',
    css: 'linear-gradient(155deg, #2b1a12 0%, #7d3f1d 55%, #c87a3b 100%)',
    from: '#2b1a12',
    to: '#c87a3b',
    ink: '#fdfaf4',
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    css: 'linear-gradient(155deg, #0f1b33 0%, #1d3c78 55%, #3767b5 100%)',
    from: '#0f1b33',
    to: '#3767b5',
    ink: '#f7f9fc',
  },
  {
    id: 'sage',
    label: 'Sage',
    css: 'linear-gradient(155deg, #13221d 0%, #244339 55%, #3d6d5d 100%)',
    from: '#13221d',
    to: '#3d6d5d',
    ink: '#f4f8f6',
  },
] as const;

export type UploadSlideState = {
  id: string;
  file: File;
  previewUrl: string;
  kind: 'image' | 'video';
  altText: string;
  aspect: AspectPreset;
  zoom: number;
  filterName: string;
  adjustments: ImageAdjustments;
  taggedUsers: PostTaggedUser[];
  durationMs: number;
  trimStartMs: number;
  trimEndMs: number;
  coverFrameMs: number;
  coverPreviewUrl: string | null;
};

export type UploadDraftMeta = {
  mode: UploadMode;
  caption: string;
  location: string;
  audioTrack: string;
  hideLikeCount: boolean;
  commentsDisabled: boolean;
  storyAudience: StoryAudience;
  updatedAt: string;
};
