import { formatApiError } from '../../lib/error-messages';
import { socialApi } from '../../lib/social-api';
import type { PostMediaMetaItem, StoryAudience } from '../../lib/social-types';
import {
  clearUploadDraft,
  processImageSlide,
  uploadFileWithRetry,
  type UploadMode,
  type UploadSlideState,
} from './upload-pipeline';
import type { UploadItemProgress } from './upload-progress-view';

export type PublishUploadParams = {
  mode: UploadMode;
  slides: UploadSlideState[];
  uploadedIds: Record<string, string>;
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
  onProgressUpdate: (updater: (prev: UploadItemProgress[]) => UploadItemProgress[]) => void;
};

export async function publishStudioUpload(params: PublishUploadParams): Promise<{
  publishedId: string;
  scheduled: boolean;
  uploadErrors: string[];
}> {
  const {
    mode,
    slides,
    uploadedIds,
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
    onProgressUpdate,
  } = params;

  const uploadErrors: string[] = [];
  await Promise.all(
    slides.map(async (sl) => {
      if (uploadedIds[sl.id]) return;
      try {
        const processed = sl.kind === 'image' ? await processImageSlide(sl) : sl.file;
        const res = await uploadFileWithRetry(processed, (fileToSend) =>
          socialApi.uploadMedia(fileToSend, {
            kind: mode === 'REEL' ? 'REEL' : 'POST',
            onProgress: (pct) => {
              onProgressUpdate((prev) =>
                prev.map((it) => (it.id === sl.id ? { ...it, percent: pct, status: 'uploading' } : it)),
              );
            },
          }),
        );
        uploadedIds[sl.id] = res.mediaId;
        onProgressUpdate((prev) =>
          prev.map((it) => (it.id === sl.id ? { ...it, percent: 100, status: 'done' } : it)),
        );
      } catch (err) {
        const msg = formatApiError(err);
        uploadErrors.push(msg);
        onProgressUpdate((prev) =>
          prev.map((it) => (it.id === sl.id ? { ...it, status: 'error', error: msg } : it)),
        );
      }
    }),
  );

  if (uploadErrors.length > 0) {
    return { publishedId: '', scheduled: false, uploadErrors };
  }

  const mediaIds = slides.map((sl) => uploadedIds[sl.id]).filter((id): id is string => Boolean(id));
  const scheduledIso = scheduledAt ? new Date(scheduledAt).toISOString() : undefined;

  if (mode === 'STORY') {
    const story = await socialApi.createStory(mediaIds, storyAudience);
    if (pollQuestion.trim()) {
      const opts = pollOptionsText
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
        .slice(0, 4);
      if (opts.length >= 2) {
        await socialApi.createStoryPoll(story.id, pollQuestion.trim(), opts).catch(() => undefined);
      }
    }
    if (qaPrompt.trim()) {
      await socialApi.createStoryQuestion(story.id, qaPrompt.trim()).catch(() => undefined);
    }
    clearUploadDraft();
    return { publishedId: story.id, scheduled: false, uploadErrors: [] };
  }

  if (mode === 'REEL') {
    const first = slides[0];
    const mediaId = mediaIds[0];
    if (!first || !mediaId) throw new Error('Missing reel media');
    const createdReel = await socialApi.createReel({
      mediaId,
      durationMs: Math.max(1000, first.trimEndMs - first.trimStartMs || first.durationMs),
      ...(caption.trim() ? { caption: caption.trim() } : {}),
      ...(audioTrack.trim() ? { audioTrack: audioTrack.trim() } : {}),
      ...(scheduledIso ? { scheduledAt: scheduledIso } : {}),
    });
    clearUploadDraft();
    return { publishedId: createdReel.id, scheduled: Boolean(scheduledIso), uploadErrors: [] };
  }

  const mediaAltText = slides
    .map((sl) => ({ mediaId: uploadedIds[sl.id] ?? '', altText: sl.altText.trim() }))
    .filter((item) => item.mediaId && item.altText);
  const mediaMeta: PostMediaMetaItem[] = slides
    .map((sl): PostMediaMetaItem | null => {
      const mediaId = uploadedIds[sl.id];
      if (!mediaId) return null;
      return {
        mediaId,
        aspectRatio: sl.aspect,
        filterName: sl.filterName,
        ...(sl.kind === 'video'
          ? { coverFrameMs: sl.coverFrameMs, trimStartMs: sl.trimStartMs, trimEndMs: sl.trimEndMs }
          : {}),
        ...(sl.taggedUsers.length > 0 ? { taggedUsers: sl.taggedUsers } : {}),
      };
    })
    .filter((item): item is PostMediaMetaItem => item !== null);

  const created = await socialApi.createPost({
    mediaIds,
    ...(caption.trim() ? { caption: caption.trim() } : {}),
    ...(location.trim() ? { location: location.trim() } : {}),
    ...(mediaAltText.length > 0 ? { mediaAltText } : {}),
    ...(mediaMeta.length > 0 ? { mediaMeta } : {}),
    hideLikeCount,
    commentsDisabled,
    ...(scheduledIso ? { scheduledAt: scheduledIso } : {}),
  });
  clearUploadDraft();
  return { publishedId: created.id, scheduled: Boolean(scheduledIso), uploadErrors: [] };
}
