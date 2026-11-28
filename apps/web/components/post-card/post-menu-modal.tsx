'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Button, Modal } from '@genx/ui-kit';
import type { CollectionRecord } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import styles from './post-card.module.css';

interface PostMenuModalProps {
  menuOpen: boolean;
  collectionsOpen: boolean;
  confirmDeleteOpen: boolean;
  isOwnPost: boolean;
  pinned: boolean;
  archived: boolean;
  profileHref: string | null;
  collections: CollectionRecord[];
  busy: boolean;
  onCloseMenu: () => void;
  onCloseCollections: () => void;
  onOpenCollections: () => void;
  onCloseDeleteConfirm: () => void;
  onOpenDeleteConfirm: () => void;
  onTogglePin: () => void;
  onToggleArchive: () => void;
  onDeletePost: () => void;
  onCopyLink: () => void;
  onPickCollection: (collectionId: string) => Promise<void>;
  onCreateCollection: (name: string) => Promise<CollectionRecord | null>;
}

export function PostMenuModal({
  menuOpen,
  collectionsOpen,
  confirmDeleteOpen,
  isOwnPost,
  pinned,
  archived,
  profileHref,
  collections,
  busy,
  onCloseMenu,
  onCloseCollections,
  onOpenCollections,
  onCloseDeleteConfirm,
  onOpenDeleteConfirm,
  onTogglePin,
  onToggleArchive,
  onDeletePost,
  onCopyLink,
  onPickCollection,
  onCreateCollection,
}: PostMenuModalProps) {
  const { tr } = useLocale();
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || creating) return;
    setCreating(true);
    try {
      const created = await onCreateCollection(trimmed);
      if (created) {
        setNewName('');
        await onPickCollection(created.id);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Modal open={menuOpen} onClose={onCloseMenu} size="sm" variant="sheet">
        <div className={styles.menuList} role="menu">
          {isOwnPost && (
            <>
              <button
                type="button"
                role="menuitem"
                className={`${styles.menuItem} ${styles.menuDanger}`}
                disabled={busy}
                onClick={() => {
                  onCloseMenu();
                  onOpenDeleteConfirm();
                }}
              >
                {tr('feed.deletePost')}
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                disabled={busy}
                onClick={() => {
                  onCloseMenu();
                  onTogglePin();
                }}
              >
                {pinned ? tr('feed.unpin') : tr('feed.pin')}
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                disabled={busy}
                onClick={() => {
                  onCloseMenu();
                  onToggleArchive();
                }}
              >
                {archived ? tr('feed.unarchive') : tr('feed.archive')}
              </button>
            </>
          )}

          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => {
              onCloseMenu();
              onOpenCollections();
            }}
          >
            {tr('feed.saveToCollection')}
          </button>

          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => {
              onCloseMenu();
              onCopyLink();
            }}
          >
            {tr('feed.copyLink')}
          </button>

          {profileHref && (
            <Link
              href={profileHref}
              role="menuitem"
              className={styles.menuItem}
              onClick={onCloseMenu}
            >
              {tr('feed.goToProfile')}
            </Link>
          )}

          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={onCloseMenu}
          >
            {tr('feed.cancel')}
          </button>
        </div>
      </Modal>

      <Modal
        open={collectionsOpen}
        onClose={onCloseCollections}
        title={tr('feed.chooseCollection')}
        size="sm"
        variant="sheet"
      >
        <div className={styles.collectionList}>
          {collections.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
              {tr('feed.noCollections')}
            </p>
          ) : (
            collections.map((col) => (
              <button
                key={col.id}
                type="button"
                className={styles.collectionBtn}
                disabled={busy}
                onClick={() => void onPickCollection(col.id)}
              >
                <span>{col.name}</span>
                <span style={{ color: 'var(--accent)', fontSize: 12 }}>+</span>
              </button>
            ))
          )}
        </div>

        <form className={styles.newCollectionForm} onSubmit={(e) => void handleCreate(e)}>
          <input
            className={styles.newCollectionInput}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={80}
            aria-label={tr('feed.collectionNamePlaceholder')}
            placeholder={tr('feed.collectionNamePlaceholder')}
          />
          <Button type="submit" size="sm" loading={creating}>
            {tr('feed.createCollection')}
          </Button>
        </form>
      </Modal>

      <Modal
        open={confirmDeleteOpen}
        onClose={onCloseDeleteConfirm}
        title={tr('feed.deleteConfirmTitle')}
        size="sm"
      >
        <p style={{ margin: '0 0 16px', color: 'var(--muted)', fontSize: 14 }}>
          {tr('feed.deleteConfirmDesc')}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button type="button" variant="secondary" size="sm" onClick={onCloseDeleteConfirm}>
            {tr('feed.cancel')}
          </Button>
          <Button type="button" variant="danger" size="sm" loading={busy} onClick={onDeletePost}>
            {tr('feed.deletePost')}
          </Button>
        </div>
      </Modal>
    </>
  );
}
