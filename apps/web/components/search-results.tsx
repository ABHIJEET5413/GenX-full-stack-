'use client';

import Link from 'next/link';
import { Fragment } from 'react';
import { Avatar, Badge, Button, Card } from '@genx/ui-kit';
import type {
  SearchHashtagResult,
  SearchPostResult,
  SearchUserResult,
} from '../lib/social-api';
import { FollowButton, type FollowUiState } from './follow-button';
import styles from '../app/search/search.module.css';

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightQueryParts(text: string, rawQuery: string): Array<{ text: string; match: boolean }> {
  const cleaned = rawQuery.trim().replace(/^[@#]/, '').trim();
  if (cleaned.length < 2) return [{ text, match: false }];
  const regex = new RegExp(`(${escapeRegex(cleaned)})`, 'gi');
  const segments = text.split(regex);
  const lower = cleaned.toLowerCase();
  return segments
    .filter((segment) => segment.length > 0)
    .map((segment) => ({ text: segment, match: segment.toLowerCase() === lower }));
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const parts = highlightQueryParts(text, query);
  return (
    <>
      {parts.map((part, idx) =>
        part.match ? (
          <mark key={idx} className={styles.highlight}>{part.text}</mark>
        ) : (
          <Fragment key={idx}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

export function UserResultCard({
  user,
  query,
  canFollow,
  similarLabel,
  onFollowStateChange,
}: {
  user: SearchUserResult;
  query: string;
  canFollow: boolean;
  followBusy?: boolean;
  followLabel?: string;
  followingLabel?: string;
  similarLabel: string;
  onToggleFollow?: (user: SearchUserResult) => void;
  onFollowStateChange?: (userId: string, nextStatus: FollowUiState) => void;
}) {
  const initialState: FollowUiState =
    user.followStatus === 'FOLLOWING' || user.isFollowing
      ? 'FOLLOWING'
      : user.followStatus === 'PENDING'
        ? 'PENDING'
        : 'NONE';
  return (
    <Card variant="flat" padding={14} className={styles.userRow}>
      <Link href={`/u/${user.username || user.id}`} className={styles.userMain}>
        <Avatar {...(user.avatarUrl ? { src: user.avatarUrl } : {})} name={user.name || user.username} size="md" />
        <div className={styles.metaCol}>
          <div className={styles.titleRow}>
            <strong>
              @<HighlightedText text={user.username} query={query} />
            </strong>
            {user.verifiedBadge && <Badge variant="accent">✓</Badge>}
            {user.isPrivate && <Badge variant="default">Private</Badge>}
            {user.fuzzyMatch && <Badge variant="default">{similarLabel}</Badge>}
          </div>
          {user.name && (
            <span className={styles.subText}>
              <HighlightedText text={user.name} query={query} />
            </span>
          )}
        </div>
      </Link>
      {canFollow && (
        <FollowButton
          targetUserId={user.id}
          targetUsername={user.username}
          initialState={initialState}
          followsMe={Boolean(user.followsMe)}
          targetIsPrivate={Boolean(user.targetIsPrivate ?? user.isPrivate)}
          size="sm"
          onStateChange={(next) => onFollowStateChange?.(user.id, next.followStatus)}
        />
      )}
    </Card>
  );
}

export function HashtagResultCard({
  hashtag,
  query,
  countText,
  similarLabel,
  onSelect,
}: {
  hashtag: SearchHashtagResult;
  query: string;
  countText: string;
  similarLabel: string;
  onSelect: (tag: string) => void;
}) {
  return (
    <button
      type="button"
      className={styles.tagCardBtn}
      onClick={() => onSelect(hashtag.tag)}
    >
      <div className={styles.metaCol}>
        <div className={styles.titleRow}>
          <strong>
            #<HighlightedText text={hashtag.tag} query={query} />
          </strong>
          {hashtag.fuzzyMatch && <Badge variant="default">{similarLabel}</Badge>}
        </div>
        <span className={styles.subText}>{countText}</span>
      </div>
      <span className={styles.openArrow} aria-hidden="true">→</span>
    </button>
  );
}

export function PostResultCard({
  post,
  query,
  similarLabel,
  noCaptionLabel,
}: {
  post: SearchPostResult;
  query: string;
  similarLabel: string;
  noCaptionLabel: string;
}) {
  const caption = post.caption ?? noCaptionLabel;
  const isVideo = post.thumbnailType?.startsWith('video/') ?? false;
  return (
    <Link href={`/p/${post.id}`} scroll={false} className={styles.postCardLink}>
      <Card variant="flat" padding={14} className={styles.postCard}>
        {post.thumbnailUrl ? (
          isVideo ? (
            <video src={post.thumbnailUrl} muted playsInline className={styles.thumb} />
          ) : (
            <img src={post.thumbnailUrl} alt={caption.slice(0, 60)} className={styles.thumb} />
          )
        ) : (
          <div className={styles.thumbPlaceholder} aria-hidden="true">
            {post.kind === 'REEL' ? '▶' : '⊞'}
          </div>
        )}
        <div className={styles.metaCol}>
          <div className={styles.titleRow}>
            <Badge variant={post.kind === 'REEL' ? 'accent' : 'default'}>{post.kind}</Badge>
            <span className={styles.authorTag}>
              {post.author.username ? `@${post.author.username}` : post.author.name}
            </span>
            {post.fuzzyMatch && <Badge variant="default">{similarLabel}</Badge>}
          </div>
          <p className={styles.captionSnippet}>
            <HighlightedText text={caption.slice(0, 180)} query={query} />
          </p>
          {post.tags.length > 0 && (
            <div className={styles.tagRow}>
              {post.tags.slice(0, 5).map((tag) => (
                <span key={tag} className={styles.miniTag}>#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
