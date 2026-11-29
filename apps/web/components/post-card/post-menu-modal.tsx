'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Archive,
  BookmarkPlus,
  ExternalLink,
  EyeOff,
  Flag,
  HeartOff,
  Info,
  Link2,
  MessageSquareOff,
  Pencil,
  Pin,
  Trash2,
  User,
  UserMinus,
  VolumeX,
} from 'lucide-react';
import { ActionMenu, Button, Modal, Sheet, type ActionMenuItem } from '@genx/ui-kit';
import type { CollectionRecord } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import s from './post-card.module.css';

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
  postHref?: string | null;
  hideLikeCount?: boolean;
  commentsDisabled?: boolean;
  isFollowingAuthor?: boolean;
  onEditPost?: () => void;
  onToggleHideLikes?: () => void;
  onToggleCommentsDisabled?: () => void;
  onUnfollow?: () => void;
  onMuteAuthor?: () => void;
  onHidePost?: () => void;
  onReportPost?: () => void;
  onAboutAccount?: () => void;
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
  postHref,
  hideLikeCount = false,
  commentsDisabled = false,
  isFollowingAuthor = false,
  onEditPost,
  onToggleHideLikes,
  onToggleCommentsDisabled,
  onUnfollow,
  onMuteAuthor,
  onHidePost,
  onReportPost,
  onAboutAccount,
}: PostMenuModalProps) {
  const { tr } = useLocale();
  const router = useRouter();
  const [creatingCollection, setCreatingCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const handleCreateCollectionSubmit = async () => {
    const trimmed = newCollectionName.trim();
    if (!trimmed) return;
    const created = await onCreateCollection(trimmed);
    if (created) {
      setNewCollectionName('');
      setCreatingCollection(false);
      await onPickCollection(created.id);
    }
  };

  const menuItems = useMemo<ActionMenuItem[]>(() => {
    const items: ActionMenuItem[] = [];
    if (isOwnPost) {
      if (onEditPost) {
        items.push({
          id: 'edit',
          label: tr('feed.editPost'),
          icon: <Pencil size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onEditPost();
          },
        });
      }
      if (onToggleHideLikes) {
        items.push({
          id: 'toggle-hide-likes',
          label: hideLikeCount ? tr('feed.showLikeCount') : tr('feed.hideLikeCount'),
          icon: <HeartOff size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onToggleHideLikes();
          },
        });
      }
      if (onToggleCommentsDisabled) {
        items.push({
          id: 'toggle-comments',
          label: commentsDisabled ? tr('feed.turnOnComments') : tr('feed.turnOffComments'),
          icon: <MessageSquareOff size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onToggleCommentsDisabled();
          },
        });
      }
      items.push(
        {
          id: 'pin',
          label: pinned ? tr('feed.unpin') : tr('feed.pin'),
          icon: <Pin size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onTogglePin();
          },
        },
        {
          id: 'archive',
          label: archived ? tr('feed.unarchive') : tr('feed.archive'),
          icon: <Archive size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onToggleArchive();
          },
        },
      );
    } else {
      if (onReportPost) {
        items.push({
          id: 'report',
          label: tr('feed.reportPost'),
          icon: <Flag size={16} />,
          tone: 'danger',
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onReportPost();
          },
        });
      }
      if (isFollowingAuthor && onUnfollow) {
        items.push({
          id: 'unfollow',
          label: tr('feed.unfollow'),
          icon: <UserMinus size={16} />,
          tone: 'danger',
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onUnfollow();
          },
        });
      }
      if (onMuteAuthor) {
        items.push({
          id: 'mute',
          label: tr('feed.muteAccount'),
          icon: <VolumeX size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onMuteAuthor();
          },
        });
      }
      if (onHidePost) {
        items.push({
          id: 'hide',
          label: tr('feed.hidePost'),
          icon: <EyeOff size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onHidePost();
          },
        });
      }
      if (onAboutAccount) {
        items.push({
          id: 'about',
          label: tr('feed.aboutAccount'),
          icon: <Info size={16} />,
          disabled: busy,
          onSelect: () => {
            onCloseMenu();
            onAboutAccount();
          },
        });
      }
    }

    items.push({
      id: 'save-collection',
      label: tr('feed.saveToCollection'),
      icon: <BookmarkPlus size={16} />,
      dividerBefore: true,
      disabled: busy,
      onSelect: () => {
        onCloseMenu();
        onOpenCollections();
      },
    });
    if (postHref) {
      items.push({
        id: 'go-post',
        label: tr('feed.goToPost'),
        icon: <ExternalLink size={16} />,
        onSelect: () => {
          onCloseMenu();
          router.push(postHref);
        },
      });
    }
    if (profileHref) {
      items.push({
        id: 'go-profile',
        label: tr('feed.goToProfile'),
        icon: <User size={16} />,
        onSelect: () => {
          onCloseMenu();
          router.push(profileHref);
        },
      });
    }
    items.push({
      id: 'copy-link',
      label: tr('feed.copyLink'),
      icon: <Link2 size={16} />,
      onSelect: () => {
        onCloseMenu();
        onCopyLink();
      },
    });
    if (isOwnPost) {
      items.push({
        id: 'delete',
        label: tr('feed.deletePost'),
        icon: <Trash2 size={16} />,
        tone: 'danger',
        dividerBefore: true,
        disabled: busy,
        onSelect: () => {
          onCloseMenu();
          onOpenDeleteConfirm();
        },
      });
    }
    return items;
  }, [
    archived,
    busy,
    commentsDisabled,
    hideLikeCount,
    isFollowingAuthor,
    isOwnPost,
    onAboutAccount,
    onCloseMenu,
    onCopyLink,
    onEditPost,
    onHidePost,
    onMuteAuthor,
    onOpenCollections,
    onOpenDeleteConfirm,
    onReportPost,
    onToggleArchive,
    onToggleCommentsDisabled,
    onToggleHideLikes,
    onTogglePin,
    onUnfollow,
    pinned,
    postHref,
    profileHref,
    router,
    tr,
  ]);

  return (
    <>
      <Sheet open={menuOpen} onClose={onCloseMenu} title={tr('feed.moreOptions')} size="sm">
        <ActionMenu items={menuItems} ariaLabel={tr('feed.moreOptions')} />
      </Sheet>

      <Modal open={collectionsOpen} onClose={onCloseCollections} title={tr('feed.chooseCollection')} size="sm">
        <div className={s.sheetList}>
          {collections.length === 0 ? (
            <p className={s.sheetEmpty}>{tr('feed.noCollections')}</p>
          ) : (
            collections.map((col) => (
              <button
                key={col.id}
                type="button"
                className={s.sheetItem}
                onClick={() => void onPickCollection(col.id)}
              >
                {col.name}
              </button>
            ))
          )}
          {creatingCollection ? (
            <div className={s.newCollectionRow}>
              <input
                className={s.newCollectionInput}
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder={tr('feed.collectionNamePlaceholder')}
                maxLength={60}
              />
              <button type="button" className={s.confirmBtnPrimary} onClick={() => void handleCreateCollectionSubmit()}>
                {tr('feed.createCollection')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={s.sheetItem}
              style={{ color: 'var(--accent)' }}
              onClick={() => setCreatingCollection(true)}
            >
              {tr('feed.newCollection')}
            </button>
          )}
        </div>
      </Modal>

      <Modal
        open={confirmDeleteOpen}
        onClose={onCloseDeleteConfirm}
        title={tr('feed.deleteConfirmTitle')}
        size="sm"
        footer={
          <div className={s.confirmActions}>
            <Button type="button" variant="ghost" onClick={onCloseDeleteConfirm}>
              {tr('feed.cancel')}
            </Button>
            <Button type="button" variant="danger" disabled={busy} onClick={onDeletePost}>
              {tr('feed.deletePost')}
            </Button>
          </div>
        }
      >
        <p className={s.confirmText}>{tr('feed.deleteConfirmDesc')}</p>
      </Modal>
    </>
  );
}
