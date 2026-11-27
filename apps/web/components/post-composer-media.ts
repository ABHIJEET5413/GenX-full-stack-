export const CONTENT_PUBLISHED_EVENT = 'genx:content-published';

export const MAX_POST_FILES = 10;
export const POST_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const POST_ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4']);
export const REEL_CLIENT_MAX_SIZE_BYTES = 100 * 1024 * 1024;
export const REEL_CLIENT_MAX_DURATION_MS = 90_000;

export function validatePostFileSelection(
  chosen: readonly File[],
  existingCount: number,
): { accepted: File[]; error?: string } {
  const remaining = MAX_POST_FILES - existingCount;
  if (remaining <= 0) {
    return { accepted: [], error: `Maximum ${MAX_POST_FILES} files per post reached.` };
  }
  const hasInvalidType = chosen.some((file) => !POST_ALLOWED_TYPES.has(file.type));
  const valid = chosen.filter((file) => POST_ALLOWED_TYPES.has(file.type));
  const accepted = valid.slice(0, remaining);

  if (hasInvalidType) {
    return {
      accepted,
      error: 'Only JPEG, PNG, WebP images and MP4 videos are supported for posts.',
    };
  }
  if (valid.length > remaining) {
    return {
      accepted,
      error: `You can attach up to ${MAX_POST_FILES} media files per post.`,
    };
  }
  return { accepted };
}

export function isMp4File(file: Pick<File, 'type' | 'name'>): boolean {
  if (file.type) return file.type === 'video/mp4';
  return file.name.toLowerCase().endsWith('.mp4');
}

export function validateReelFileBasic(file: Pick<File, 'type' | 'name' | 'size'>): string | null {
  if (!isMp4File(file)) return 'Reels only support MP4 video files.';
  if (file.size > REEL_CLIENT_MAX_SIZE_BYTES) return 'Reel video must be 100 MB or smaller.';
  return null;
}

export function validateReelDurationMs(durationMs: number): string | null {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return 'Could not read MP4 duration.';
  if (durationMs > REEL_CLIENT_MAX_DURATION_MS) return 'Reel video duration must be 90 seconds or less.';
  return null;
}

export function measureMp4DurationMs(objectUrl: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
    };
    video.onloadedmetadata = () => {
      const durationMs = Math.round(video.duration * 1000);
      cleanup();
      const err = validateReelDurationMs(durationMs);
      if (err) {
        reject(new Error(err));
        return;
      }
      resolve(durationMs);
    };
    video.onerror = () => {
      cleanup();
      reject(new Error('Selected file could not be decoded as a valid MP4 video.'));
    };
    video.src = objectUrl;
  });
}

export function formatBytesMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
