import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_ADJUSTMENTS,
  buildCssFilter,
  clearUploadDraft,
  loadUploadDraft,
  saveUploadDraft,
  uploadFileWithRetry,
} from './upload-pipeline';

describe('upload-pipeline', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });
    clearUploadDraft();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds CSS filters from presets and manual adjustments', () => {
    expect(buildCssFilter('original', DEFAULT_ADJUSTMENTS)).toBe('none');
    expect(buildCssFilter('mono', DEFAULT_ADJUSTMENTS)).toContain('grayscale(1)');

    const adjusted = buildCssFilter('obsidian', {
      brightness: 20,
      contrast: -10,
      saturation: 15,
      warmth: 25,
    });
    expect(adjusted).toContain('contrast(1.12)');
    expect(adjusted).toContain('brightness(1.20)');
    expect(adjusted).toContain('contrast(0.90)');
    expect(adjusted).toContain('saturate(1.15)');
    expect(adjusted).toContain('sepia(0.25)');
  });

  it('retries failed uploads and resolves on success', async () => {
    const file = new File(['abc'], 'photo.jpg', { type: 'image/jpeg' });
    const uploader = vi
      .fn<(f: File) => Promise<{ mediaId: string }>>()
      .mockRejectedValueOnce(new Error('TRANSIENT'))
      .mockResolvedValueOnce({ mediaId: 'media-123' });

    const res = await uploadFileWithRetry(file, uploader, 2, [1, 1]);
    expect(res.mediaId).toBe('media-123');
    expect(uploader).toHaveBeenCalledTimes(2);
  });

  it('throws the final error after exhausting retries', async () => {
    const file = new File(['abc'], 'photo.jpg', { type: 'image/jpeg' });
    const uploader = vi
      .fn<(f: File) => Promise<{ mediaId: string }>>()
      .mockRejectedValue(new Error('NETWORK_DOWN'));

    await expect(uploadFileWithRetry(file, uploader, 2, [1, 1])).rejects.toThrow('NETWORK_DOWN');
    expect(uploader).toHaveBeenCalledTimes(3);
  });

  it('saves, loads, and clears upload drafts safely', () => {
    expect(loadUploadDraft()).toBeNull();
    saveUploadDraft({
      mode: 'POST',
      caption: 'Golden hour #sunset',
      location: 'Mumbai',
      audioTrack: '',
      hideLikeCount: true,
      commentsDisabled: false,
      storyAudience: 'CLOSE_FRIENDS',
      updatedAt: '2026-11-29T12:00:00.000Z',
    });

    const loaded = loadUploadDraft();
    expect(loaded).not.toBeNull();
    expect(loaded?.caption).toBe('Golden hour #sunset');
    expect(loaded?.hideLikeCount).toBe(true);
    expect(loaded?.storyAudience).toBe('CLOSE_FRIENDS');

    clearUploadDraft();
    expect(loadUploadDraft()).toBeNull();
  });
});
