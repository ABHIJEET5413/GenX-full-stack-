'use client';

import Link from 'next/link';
import { useState } from 'react';
import { parseCaptionSegments, type NormalizedFeedAuthor } from '../../lib/feed-format';
import { useLocale } from '../app-providers';
import styles from './post-card.module.css';

interface PostCaptionProps {
  caption: string | null | undefined;
  author: NormalizedFeedAuthor;
}

export function PostCaption({ caption, author }: PostCaptionProps) {
  const { tr } = useLocale();
  const [expanded, setExpanded] = useState(false);
  const trimmed = caption?.trim() ?? '';
  if (!trimmed) return null;

  const isLong = trimmed.length > 105 || trimmed.split(/\r?\n/).length > 2;
  const segments = parseCaptionSegments(trimmed);

  return (
    <div className={styles.captionWrap}>
      <div className={!expanded && isLong ? styles.captionClamp : undefined}>
        {author.handleHref ? (
          <Link href={author.handleHref} className={styles.captionUser}>
            {author.username}
          </Link>
        ) : (
          <span className={styles.captionUser}>{author.username}</span>
        )}
        <span>
          {segments.map((seg, i) =>
            seg.type === 'text' ? (
              <span key={i}>{seg.value}</span>
            ) : (
              <Link key={i} href={seg.target} className={styles.captionToken}>
                {seg.value}
              </Link>
            ),
          )}
        </span>
      </div>
      {isLong && (
        <button
          type="button"
          className={styles.moreToggle}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? tr('feed.lessText') : tr('feed.moreText')}
        </button>
      )}
    </div>
  );
}
