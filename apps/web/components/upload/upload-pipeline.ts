import {
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  TEXT_STORY_GRADIENTS,
  type AspectPreset,
  type ImageAdjustments,
  type UploadDraftMeta,
  type UploadSlideState,
} from './upload-presets';

export {
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  TEXT_STORY_GRADIENTS,
  type AspectPreset,
  type FilterPreset,
  type ImageAdjustments,
  type TextStoryGradient,
  type UploadDraftMeta,
  type UploadMode,
  type UploadSlideState,
} from './upload-presets';

const DRAFT_STORAGE_KEY = 'genx:upload-draft:v1';
const RETRY_DELAYS_MS = [250, 600] as const;

export function buildCssFilter(filterName: string, adjustments: ImageAdjustments): string {
  const parts: string[] = [];
  const preset = FILTER_PRESETS.find((item) => item.id === filterName);
  if (preset && preset.cssFilter !== 'none') parts.push(preset.cssFilter);
  if (adjustments.brightness !== 0) parts.push(`brightness(${(1 + adjustments.brightness / 100).toFixed(2)})`);
  if (adjustments.contrast !== 0) parts.push(`contrast(${(1 + adjustments.contrast / 100).toFixed(2)})`);
  if (adjustments.saturation !== 0) parts.push(`saturate(${(1 + adjustments.saturation / 100).toFixed(2)})`);
  if (adjustments.warmth > 0) parts.push(`sepia(${(adjustments.warmth / 100).toFixed(2)})`);
  else if (adjustments.warmth < 0) parts.push(`hue-rotate(${Math.round(adjustments.warmth * 0.45)}deg)`);
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function getAspectRatioNumeric(aspect: AspectPreset): number | null {
  switch (aspect) {
    case '1:1':
      return 1;
    case '4:5':
      return 4 / 5;
    case '1.91:1':
      return 1.91;
    case '9:16':
      return 9 / 16;
    default:
      return null;
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), mime, quality));
}

export async function processImageSlide(slide: UploadSlideState, maxDim = 1920): Promise<File> {
  if (slide.kind !== 'image' || typeof document === 'undefined') return slide.file;
  const hasEdits =
    slide.aspect !== 'original' ||
    slide.zoom > 1.01 ||
    buildCssFilter(slide.filterName, slide.adjustments) !== 'none';

  try {
    const img = await loadImageElement(slide.previewUrl);
    const natW = Math.max(1, img.naturalWidth || img.width);
    const natH = Math.max(1, img.naturalHeight || img.height);
    if (!hasEdits && Math.max(natW, natH) <= maxDim) return slide.file;

    const targetRatio = getAspectRatioNumeric(slide.aspect) ?? natW / natH;
    let cropW = natW / natH > targetRatio ? natH * targetRatio : natW;
    let cropH = natW / natH > targetRatio ? natH : natW / targetRatio;
    const zoom = Math.max(1, Math.min(2, slide.zoom || 1));
    cropW /= zoom;
    cropH /= zoom;

    const scale = Math.min(1, maxDim / Math.max(cropW, cropH));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(cropW * scale));
    canvas.height = Math.max(1, Math.round(cropH * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return slide.file;

    const filterCss = buildCssFilter(slide.filterName, slide.adjustments);
    if (filterCss !== 'none') ctx.filter = filterCss;
    ctx.drawImage(
      img,
      (natW - cropW) / 2,
      (natH - cropH) / 2,
      cropW,
      cropH,
      0,
      0,
      canvas.width,
      canvas.height,
    );

    const blob =
      (await canvasToBlob(canvas, 'image/webp', 0.9)) ??
      (await canvasToBlob(canvas, 'image/jpeg', 0.9));
    if (!blob) return slide.file;

    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const baseName = slide.file.name.replace(/\.[^.]+$/, '') || 'upload';
    return new File([blob], `${baseName}.${ext}`, { type: blob.type });
  } catch {
    return slide.file;
  }
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0] ?? '';
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i] ?? ''}`;
      if (ctx.measureText(candidate).width <= maxWidth) current = candidate;
      else {
        lines.push(current);
        current = words[i] ?? '';
      }
    }
    lines.push(current);
  }
  return lines.slice(0, 14);
}

export async function renderTextStoryImage(text: string, gradientId: string): Promise<File> {
  const palette = TEXT_STORY_GRADIENTS.find((g) => g.id === gradientId) ?? TEXT_STORY_GRADIENTS[0]!;
  const safeText = text.trim() || 'GenX Story';

  if (typeof document !== 'undefined') {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
        grad.addColorStop(0, palette.from);
        grad.addColorStop(1, palette.to);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 1920);

        ctx.fillStyle = palette.ink;
        ctx.font = '600 62px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const lines = wrapTextLines(ctx, safeText, 860);
        const startY = 960 - ((lines.length - 1) * 82) / 2;
        lines.forEach((line, idx) => ctx.fillText(line, 540, startY + idx * 82));

        const blob =
          (await canvasToBlob(canvas, 'image/webp', 0.92)) ??
          (await canvasToBlob(canvas, 'image/png', 0.95));
        if (blob) {
          const ext = blob.type === 'image/webp' ? 'webp' : 'png';
          return new File([blob], `story-${palette.id}.${ext}`, { type: blob.type });
        }
      }
    } catch {
      // Fallback below
    }
  }

  const fallbackBytes = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196,
    137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68,
    174, 66, 96, 130,
  ]);
  return new File([fallbackBytes], `story-${palette.id}.png`, { type: 'image/png' });
}

export async function captureVideoCoverFrame(file: File, timeMs: number): Promise<string | null> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return null;
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'metadata';
  video.muted = true;
  video.playsInline = true;
  video.src = objectUrl;

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('VIDEO_TIMEOUT')), 4000);
      video.onloadeddata = () => {
        clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timer);
        reject(new Error('VIDEO_ERROR'));
      };
    });

    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 1500);
      video.onseeked = () => {
        clearTimeout(timer);
        resolve();
      };
      video.currentTime = Math.max(0, Math.min(video.duration || 0, timeMs / 1000));
    });

    const w = Math.max(1, video.videoWidth || 720);
    const h = Math.max(1, video.videoHeight || 1280);
    const scale = Math.min(1, 640 / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadFileWithRetry(
  file: File,
  uploader: (f: File) => Promise<{ mediaId: string }>,
  maxRetries = 2,
  delaysMs: readonly number[] = RETRY_DELAYS_MS,
): Promise<{ mediaId: string }> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await uploader(file);
    } catch (err) {
      lastError = err;
      if (attempt >= maxRetries) break;
      await new Promise((resolve) => setTimeout(resolve, delaysMs[attempt] ?? 600));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('UPLOAD_FAILED');
}

export function saveUploadDraft(draft: UploadDraftMeta): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}

export function loadUploadDraft(): UploadDraftMeta | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UploadDraftMeta>;
    if (!parsed || (parsed.mode !== 'POST' && parsed.mode !== 'REEL' && parsed.mode !== 'STORY')) {
      return null;
    }
    return {
      mode: parsed.mode,
      caption: typeof parsed.caption === 'string' ? parsed.caption : '',
      location: typeof parsed.location === 'string' ? parsed.location : '',
      audioTrack: typeof parsed.audioTrack === 'string' ? parsed.audioTrack : '',
      hideLikeCount: Boolean(parsed.hideLikeCount),
      commentsDisabled: Boolean(parsed.commentsDisabled),
      storyAudience:
        parsed.storyAudience === 'PUBLIC' ||
        parsed.storyAudience === 'FOLLOWERS' ||
        parsed.storyAudience === 'CLOSE_FRIENDS' ||
        parsed.storyAudience === 'CUSTOM'
          ? parsed.storyAudience
          : 'FOLLOWERS',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function clearUploadDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function createInitialSlideState(file: File, previewUrl: string, mode: 'POST' | 'REEL' | 'STORY', durationMs: number): UploadSlideState {
  const isVideo = file.type.startsWith('video/');
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    file,
    previewUrl,
    kind: isVideo ? 'video' : 'image',
    altText: '',
    aspect: mode === 'REEL' || mode === 'STORY' ? '9:16' : 'original',
    zoom: 1,
    filterName: 'original',
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    taggedUsers: [],
    durationMs,
    trimStartMs: 0,
    trimEndMs: durationMs,
    coverFrameMs: 0,
    coverPreviewUrl: null,
  };
}
