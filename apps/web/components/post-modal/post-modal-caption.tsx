'use client';

import Link from 'next/link';
import {
  formatFeedRelativeTime,
  formatFeedTooltipDate,
  parseCaptionSegments,
  type NormalizedFeedAuthor,
} from '../../lib/feed-format';
import s from './post-modal.module.css';

export function PostModalCaption({
  author,
  caption,
  createdAt,
}: {
  author: NormalizedFeedAuthor;
  caption: string;
  createdAt: string;
}) {
  return (
    <div className={s.captionRow}>
      {author.avatarUrl ? (
        <img src={author.avatarUrl} alt={author.username} width={32} height={32} className={s.commentAvatarImg} />
      ) : (
        <span className={s.commentAvatarFallback}>{author.initial}</span>
      )}
      <div className={s.commentBodyCol}>
        <div className={s.commentText}>
          {author.handleHref ? (
            <Link href={author.handleHref} className={s.commentUsername}>
              {author.username}
            </Link>
          ) : (
            <span className={s.commentUsername}>{author.username}</span>
          )}
          <span>
            {parseCaptionSegments(caption).map((seg, idx) =>
              seg.type === 'text' ? (
                <span key={idx}>{seg.value}</span>
              ) : (
                <Link key={idx} href={seg.target} className={s.tokenLink}>
                  {seg.value}
                </Link>
              ),
            )}
          </span>
        </div>
        <div className={s.commentMetaRow}>
          <time dateTime={createdAt} title={formatFeedTooltipDate(createdAt)}>
            {formatFeedRelativeTime(createdAt)}
          </time>
        </div>
      </div>
    </div>
  );
}
