'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button, Sheet, Spinner } from '@genx/ui-kit';
import { usePostCommentsController } from '../../lib/use-post-comments';
import { useAuth, useLocale } from '../app-providers';
import { LockedFeatureNotice } from '../locked-feature-notice';
import { PostCommentItem } from '../post-modal/post-comment-item';
import s from './reel-comments-sheet.module.css';

interface ReelCommentsSheetProps {
  reelId: string | null;
  onClose: () => void;
  onCommentCountChange?: (reelId: string, count: number) => void;
}

export function ReelCommentsSheet({
  reelId,
  onClose,
  onCommentCountChange,
}: ReelCommentsSheetProps) {
  const { user } = useAuth();
  const { tr } = useLocale();
  const isAnonymous = !user || user.accountType === 'ANONYMOUS';

  return (
    <Sheet
      open={Boolean(reelId)}
      onClose={onClose}
      title={tr('reels.commentsTitle')}
      size="md"
    >
      {reelId && (
        <ReelCommentsInner
          reelId={reelId}
          user={user}
          isAnonymous={isAnonymous}
          onClose={onClose}
          {...(onCommentCountChange ? { onCommentCountChange } : {})}
        />
      )}
    </Sheet>
  );
}

function ReelCommentsInner({
  reelId,
  user,
  isAnonymous,
  onClose,
  onCommentCountChange,
}: {
  reelId: string;
  user: ReturnType<typeof useAuth>['user'];
  isAnonymous: boolean;
  onClose: () => void;
  onCommentCountChange?: (reelId: string, count: number) => void;
}) {
  const { tr } = useLocale();
  const ctrl = usePostCommentsController(reelId, user, isAnonymous, onClose);
  const [body, setBody] = useState('');
  const [replyTarget, setReplyTarget] = useState<{ commentId: string; username: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (ctrl.status === 'ready') {
      onCommentCountChange?.(reelId, ctrl.commentCount);
    }
  }, [reelId, ctrl.status, ctrl.commentCount, onCommentCountChange]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || submitting || isAnonymous) return;
    setSubmitting(true);
    setBody('');
    const parentId = replyTarget?.commentId;
    setReplyTarget(null);
    try {
      await ctrl.submitComment(trimmed, parentId);
      inputRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartReply = (rootCommentId: string, username: string) => {
    setReplyTarget({ commentId: rootCommentId, username });
    setBody((prev) => {
      const prefix = `@${username} `;
      return prev.startsWith(prefix) ? prev : `${prefix}${prev.trimStart()}`;
    });
    inputRef.current?.focus();
  };

  return (
    <div className={s.sheetBody}>
      <div className={s.scrollList}>
        {ctrl.status === 'loading' || ctrl.commentsLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
            <Spinner size="md" />
          </div>
        ) : isAnonymous ? (
          <LockedFeatureNotice feature={tr('reels.commentsTitle')} />
        ) : ctrl.comments.length === 0 ? (
          <p className={s.emptyText}>{tr('feed.noCommentsYet')}</p>
        ) : (
          <>
            {ctrl.comments.map((c) => (
              <PostCommentItem
                key={c.id}
                comment={c}
                postAuthorId={ctrl.post?.authorId ?? ''}
                viewerId={user?.id}
                highlightId={null}
                repliesExpanded={Boolean(ctrl.expandedReplies[c.id])}
                repliesLoading={Boolean(ctrl.repliesLoading[c.id])}
                repliesCursor={ctrl.repliesCursor[c.id]}
                onReply={handleStartReply}
                onToggleLike={(item) => void ctrl.toggleCommentLike(item)}
                onDelete={(item) => void ctrl.deleteComment(item, tr('feed.commentDeleted'))}
                onRetry={(failed) => void ctrl.submitComment(failed.body, failed.parentId ?? failed.parentCommentId ?? undefined, failed.id)}
                onExpandReplies={(id) => void ctrl.expandReplies(id)}
                onCollapseReplies={(id) => ctrl.collapseReplies(id)}
                onLoadMoreReplies={(id) => void ctrl.loadReplies(id, ctrl.repliesCursor[id])}
              />
            ))}
            {ctrl.commentsCursor && (
              <button
                type="button"
                className={s.loadMore}
                disabled={ctrl.loadingMore}
                onClick={() => void ctrl.loadMoreComments()}
              >
                {ctrl.loadingMore ? '…' : tr('feed.viewMoreReplies')}
              </button>
            )}
          </>
        )}
      </div>

      {!isAnonymous && ctrl.post?.commentsDisabled ? (
        <div className={s.disabledBox}>{tr('feed.commentsDisabledNotice')}</div>
      ) : (
        !isAnonymous && (
          <>
            {replyTarget && (
              <div className={s.replyChip}>
                <span>
                  {tr('feed.replyingTo').replace('{username}', replyTarget.username)}
                </span>
                <button
                  type="button"
                  className={s.replyCancel}
                  aria-label="Cancel reply"
                  onClick={() => setReplyTarget(null)}
                >
                  <X size={13} strokeWidth={2} />
                </button>
              </div>
            )}
            <form className={s.composer} onSubmit={(e) => void handleSubmit(e)}>
              <input
                ref={inputRef}
                type="text"
                className={s.input}
                aria-label={tr('feed.addCommentPlaceholder')}
                placeholder={tr('feed.addCommentPlaceholder')}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
              <Button type="submit" size="sm" variant="primary" loading={submitting} disabled={!body.trim()}>
                {tr('feed.postComment')}
              </Button>
            </form>
          </>
        )
      )}
    </div>
  );
}
