'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Avatar, Badge, Button, Card, useToast } from '@genx/ui-kit';
import { shortUserId } from '../lib/error-messages';
import { socialApi, type CollectionRecord, type FeedPost } from '../lib/social-api';
import { useAuth, useLocale } from './app-providers';
import { MediaCarousel } from './media-carousel';
import styles from './live-feed.module.css';

interface PostCardProps {
  post: FeedPost;
  collections: CollectionRecord[];
  onCreateCollection: (name: string) => Promise<CollectionRecord | null>;
  onAction: (operation: () => Promise<void>, successMessage?: string) => Promise<boolean>;
}

export function PostCard({ post, collections, onCreateCollection, onAction }: PostCardProps) {
  const { tr } = useLocale();
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAnonymousView = user?.accountType === 'ANONYMOUS' || !post.authorId;
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);
  const [liked, setLiked] = useState(Boolean(post.isLikedByMe));
  const [saved, setSaved] = useState(Boolean(post.isSavedByMe));
  const [archived, setArchived] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState('');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showNewCollection, setShowNewCollection] = useState(false);

  const submitComment = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!comment.trim()) return;
    const ok = await onAction(async () => {
      await socialApi.comment(post.id, comment.trim());
      setComment('');
      setSent(true);
    }, 'Comment posted.');
    if (ok) setSent(true);
  };

  const toggleArchive = async () => {
    const next = !archived;
    const ok = await onAction(
      () => (next ? socialApi.archive(post.id) : socialApi.unarchive(post.id)),
      next ? 'Post archived.' : 'Post unarchived.',
    );
    if (ok) setArchived(next);
  };

  const togglePin = async () => {
    const next = !pinned;
    const ok = await onAction(
      () => (next ? socialApi.pin(post.id) : socialApi.unpin(post.id)),
      next ? 'Post pinned.' : 'Post unpinned.',
    );
    if (ok) setPinned(next);
  };

  const saveToCollection = async () => {
    const targetId = selectedCollectionId || collections[0]?.id;
    if (!targetId) {
      addToast('warning', 'Create or choose a collection first.');
      setShowNewCollection(true);
      return;
    }
    await onAction(() => socialApi.addCollectionItem(targetId, post.id), 'Saved to collection.');
  };

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) return;
    const created = await onCreateCollection(newCollectionName.trim());
    if (created) {
      setSelectedCollectionId(created.id);
      setNewCollectionName('');
      setShowNewCollection(false);
    }
  };

  return (
    <Card variant="flat" padding={20} className={styles.post} role="article">
      <header className={styles.postHeader}>
        <Avatar name={post.authorId && !isAnonymousView ? post.authorId.slice(0, 2).toUpperCase() : 'GU'} size="sm" />
        <div className={styles.postMeta}>
          {post.authorId && !isAnonymousView ? (
            <Link href={`/u/${post.authorId}`} className={styles.authorLink}>
              <strong>{shortUserId(post.authorId)}</strong>
            </Link>
          ) : (
            <strong>{post.author?.name ?? tr('guest.anonymousAuthor')}</strong>
          )}
          <Link href={`/post/${post.id}`} className={styles.timeLink}>
            <small>{new Date(post.createdAt).toLocaleString()}</small>
          </Link>
        </div>
        <div className={styles.badges}>
          {pinned && <Badge variant="accent">Pinned</Badge>}
          {archived && <Badge variant="warning">Archived</Badge>}
        </div>
      </header>

      <MediaCarousel media={post.media} />

      <p className={styles.caption}>{post.caption || <em>Media post</em>}</p>

      {isAnonymousView ? (
        <div className={styles.actions}>
          <Link href={`/post/${post.id}`} className={styles.detailLink}>View post →</Link>
          <Link href="/complete-account" className={styles.detailLink}>🔒 {tr('guest.lockedPrompt')}</Link>
        </div>
      ) : (
        <>
          <div className={styles.actions}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const next = !liked;
                void onAction(() => (next ? socialApi.like(post.id) : socialApi.unlike(post.id)), next ? 'Liked post.' : 'Unliked post.').then((ok) => {
                  if (ok) setLiked(next);
                });
              }}
            >
              {liked ? `♥ ${tr('feed.like')}` : tr('feed.like')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={saved}
              aria-label={saved ? 'Remove from saved' : tr('feed.save')}
              onClick={() => {
                const next = !saved;
                setSaved(next);
                void onAction(
                  () => (next ? socialApi.savePost(post.id) : socialApi.unsavePost(post.id)),
                  next ? 'Saved.' : 'Removed from saved.',
                ).then((ok) => {
                  if (!ok) setSaved(!next);
                });
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" style={{ verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              {saved ? 'Saved' : tr('feed.save')}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => void togglePin()}>
              {pinned ? 'Unpin' : tr('feed.pin')}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => void toggleArchive()}>
              {archived ? 'Unarchive' : tr('feed.archive')}
            </Button>
            <Link href={`/post/${post.id}`} className={styles.detailLink}>
              Thread →
            </Link>
          </div>

          <div className={styles.collectionBar}>
            <select
              aria-label={`Collection for post ${post.id}`}
              className={styles.select}
              value={selectedCollectionId || collections[0]?.id || ''}
              onChange={(event) => setSelectedCollectionId(event.target.value)}
            >
              {collections.length === 0 && <option value="">No collections yet</option>}
              {collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </select>
            <Button type="button" variant="secondary" size="sm" onClick={() => void saveToCollection()}>
              Save to collection
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowNewCollection((v) => !v)}>
              + New
            </Button>
          </div>

          {showNewCollection && (
            <div className={styles.newCollectionRow}>
              <input
                aria-label="New collection name"
                className={styles.input}
                value={newCollectionName}
                onChange={(event) => setNewCollectionName(event.target.value)}
                maxLength={80}
                placeholder="Collection name"
              />
              <Button type="button" size="sm" onClick={() => void handleCreateCollection()}>
                Create
              </Button>
            </div>
          )}

          <form className={styles.comment} onSubmit={submitComment}>
            <label className={styles.srOnly} htmlFor={`comment-${post.id}`}>
              Add a comment
            </label>
            <input
              id={`comment-${post.id}`}
              className={styles.input}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={2000}
              placeholder="Add a comment…"
            />
            <Button type="submit" size="sm">
              {tr('feed.postComment')}
            </Button>
          </form>
          {sent && <small className={styles.sent}>Comment posted.</small>}
        </>
      )}
    </Card>
  );
}
