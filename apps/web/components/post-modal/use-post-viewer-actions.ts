'use client';

import { useEffect, useState } from 'react';
import { useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import { emitPostSync, subscribePostSync } from '../../lib/post-sync-bus';
import { socialApi } from '../../lib/social-api';
import type { PostDetail, SafetyReportCategory } from '../../lib/social-types';
import { useLocale } from '../app-providers';

export function usePostViewerActions(
  postId: string,
  post: PostDetail | null,
  onFollowStatusSync: (status: 'NONE' | 'PENDING' | 'FOLLOWING') => void,
  onCloseParent: () => void,
) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [captionOverride, setCaptionOverride] = useState<string | null | undefined>(undefined);
  const [locationOverride, setLocationOverride] = useState<string | null | undefined>(undefined);
  const [hideLikesOverride, setHideLikesOverride] = useState<boolean | undefined>(undefined);
  const [commentsDisabledOverride, setCommentsDisabledOverride] = useState<boolean | undefined>(undefined);
  const [editOpen, setEditOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    setCaptionOverride(undefined);
    setLocationOverride(undefined);
    setHideLikesOverride(undefined);
    setCommentsDisabledOverride(undefined);
  }, [postId]);

  useEffect(() => {
    return subscribePostSync((ev) => {
      if (ev.type === 'post-updated' && ev.postId === postId) {
        if (ev.caption !== undefined) setCaptionOverride(ev.caption);
        if (ev.location !== undefined) setLocationOverride(ev.location);
        if (ev.hideLikeCount !== undefined) setHideLikesOverride(ev.hideLikeCount);
        if (ev.commentsDisabled !== undefined) setCommentsDisabledOverride(ev.commentsDisabled);
      }
    });
  }, [postId]);

  const effectiveCaption = captionOverride !== undefined ? captionOverride : (post?.caption ?? null);
  const effectiveLocation = locationOverride !== undefined ? locationOverride : (post?.location ?? null);
  const hideLikeCount = hideLikesOverride ?? Boolean(post?.hideLikeCount);
  const commentsDisabled = commentsDisabledOverride ?? Boolean(post?.commentsDisabled);

  const patchPost = async (input: {
    caption?: string | null;
    location?: string | null;
    hideLikeCount?: boolean;
    commentsDisabled?: boolean;
  }) => {
    setActionBusy(true);
    try {
      const updated = await socialApi.updatePost(postId, input);
      setCaptionOverride(updated.caption);
      setLocationOverride(updated.location);
      setHideLikesOverride(updated.hideLikeCount);
      setCommentsDisabledOverride(updated.commentsDisabled);
      emitPostSync({
        type: 'post-updated',
        postId,
        caption: updated.caption,
        location: updated.location,
        hideLikeCount: updated.hideLikeCount,
        commentsDisabled: updated.commentsDisabled,
      });
      addToast('success', tr('feed.postUpdatedToast'));
      setEditOpen(false);
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleUnfollow = async () => {
    const authorId = post?.authorId;
    if (!authorId) return;
    setActionBusy(true);
    try {
      await socialApi.unfollow(authorId);
      onFollowStatusSync('NONE');
      emitPostSync({ type: 'follow', authorId, followStatus: 'NONE' });
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleMuteAuthor = async () => {
    const authorId = post?.authorId;
    if (!authorId) return;
    setActionBusy(true);
    try {
      await socialApi.setPreference(authorId, 'MUTE');
      addToast('info', tr('feed.mutedToast'));
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleHidePost = () => {
    addToast('info', tr('feed.postHiddenToast'));
    emitPostSync({ type: 'post-deleted', postId });
    onCloseParent();
  };

  const handleReportPost = async (category: SafetyReportCategory, details: string) => {
    setActionBusy(true);
    try {
      await socialApi.reportContent({
        targetType: 'POST',
        targetId: postId,
        category,
        details,
      });
      addToast('success', tr('feed.postReportedToast'));
      setReportOpen(false);
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setActionBusy(false);
    }
  };

  return {
    effectiveCaption,
    effectiveLocation,
    hideLikeCount,
    commentsDisabled,
    editOpen,
    setEditOpen,
    reportOpen,
    setReportOpen,
    aboutOpen,
    setAboutOpen,
    actionBusy,
    patchPost,
    handleUnfollow,
    handleMuteAuthor,
    handleHidePost,
    handleReportPost,
  };
}
