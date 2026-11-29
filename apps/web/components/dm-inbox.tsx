'use client';

import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { ArrowLeft, Bell, BellOff, MoreHorizontal, Pin, SquarePen } from 'lucide-react';
import { formatCompactAge, formatRowPreview } from '../lib/dm-format';
import { sortConversationsWithPins } from '../lib/dm-offline-queue';
import type { DmConversationListItem, DmFolder } from '../lib/dm-types';
import { useLocale } from './app-providers';
import s from './dm-inbox.module.css';

type DmInboxProps = {
  myUsername: string;
  myUserId: string;
  folder: DmFolder;
  activeConversationId: string | null;
  items: DmConversationListItem[];
  pinnedIds: string[];
  unreadRequestsCount: number;
  loading: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  onFolderChange: (next: DmFolder) => void;
  onSelectConversation: (conversationId: string) => void;
  onOpenCompose: () => void;
  onLoadMore: () => void;
  onTogglePin: (conv: DmConversationListItem) => void;
  onMarkUnread: (conv: DmConversationListItem) => void;
  onToggleMute: (conv: DmConversationListItem) => void;
  onToggleArchive: (conv: DmConversationListItem) => void;
  onDeleteChat: (conv: DmConversationListItem) => void;
  onBlockUser: (conv: DmConversationListItem) => void;
};

export function DmInbox({
  myUsername,
  myUserId,
  folder,
  activeConversationId,
  items,
  pinnedIds,
  unreadRequestsCount,
  loading,
  hasMore,
  loadingMore,
  onFolderChange,
  onSelectConversation,
  onOpenCompose,
  onLoadMore,
  onTogglePin,
  onMarkUnread,
  onToggleMute,
  onToggleArchive,
  onDeleteChat,
  onBlockUser,
}: DmInboxProps) {
  const { tr } = useLocale();
  const [filterText, setFilterText] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>('unsupported');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPerm(Notification.permission);
    }
  }, []);

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const next = await Notification.requestPermission();
      setNotifPerm(next);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    if (!menuOpenId) return;
    const close = () => setMenuOpenId(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [menuOpenId]);

  const orderedItems = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const matched = !q
      ? items
      : items.filter(
          (item) => item.peer.username.toLowerCase().includes(q) || item.peer.name.toLowerCase().includes(q),
        );
    return folder === 'inbox' ? sortConversationsWithPins(matched, pinnedIds) : matched;
  }, [filterText, items, pinnedIds, folder]);

  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);

  const openContextMenu = (e: MouseEvent, convId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpenId((prev) => (prev === convId ? null : convId));
  };

  const emptyMessage =
    folder === 'requests'
      ? tr('messages.noRequestsYet')
      : folder === 'archived'
        ? tr('messages.noArchivedYet')
        : tr('messages.noMessagesYet');

  return (
    <aside className={s.inboxPane} aria-label={tr('messages.title')}>
      <div className={s.header}>
        <button type="button" className={s.usernameBtn} onClick={() => onFolderChange('inbox')}>
          <span>@{myUsername}</span>
        </button>
        <div className={s.headerActions}>
          {notifPerm === 'default' && (
            <button type="button" className={s.iconBtn} onClick={() => void requestNotifications()} aria-label={tr('calls.notifyCta')} title={tr('calls.notifyCta')}>
              <Bell size={18} strokeWidth={1.9} />
            </button>
          )}
          <button type="button" className={s.iconBtn} onClick={onOpenCompose} aria-label={tr('messages.newMessageTitle')} title={tr('messages.newMessageTitle')}>
            <SquarePen size={18} strokeWidth={1.9} />
          </button>
        </div>
      </div>

      <div className={s.searchWrap}>
        <input
          type="search"
          className={s.searchInput}
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder={tr('messages.searchPlaceholder')}
          aria-label={tr('messages.searchPlaceholder')}
        />
      </div>

      <div className={s.sectionBar}>
        {folder === 'inbox' ? (
          <>
            <span className={s.sectionTitle}>{tr('messages.primaryHeading')}</span>
            <button type="button" className={s.requestsLink} onClick={() => onFolderChange('requests')}>
              <span>{tr('messages.requestsLabel')}</span>
              {unreadRequestsCount > 0 && <span className={s.requestsBadge}>{unreadRequestsCount}</span>}
            </button>
          </>
        ) : (
          <>
            <button type="button" className={s.backTabBtn} onClick={() => onFolderChange('inbox')}>
              <ArrowLeft size={14} strokeWidth={2} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {tr('messages.primaryHeading')}
            </button>
            <span className={s.sectionTitle}>
              {folder === 'requests' ? tr('messages.requestsLabel') : tr('messages.archivedHeading')}
            </span>
          </>
        )}
      </div>

      <div className={s.listScroll}>
        {loading && items.length === 0 ? (
          [0, 1, 2, 3].map((idx) => (
            <div key={idx} className={s.skeletonRow} aria-hidden="true">
              <div className={s.skeletonCircle} />
              <div className={s.skeletonLines}>
                <div className={s.skeletonBar} style={{ width: '55%' }} />
                <div className={s.skeletonBar} style={{ width: '80%' }} />
              </div>
            </div>
          ))
        ) : orderedItems.length === 0 ? (
          <div className={s.emptyState}>{emptyMessage}</div>
        ) : (
          orderedItems.map((conv) => {
            const displayName = conv.peer.name || conv.peer.username;
            const preview = formatRowPreview(conv, myUserId, tr);
            const age = formatCompactAge(conv.lastMessage?.createdAt ?? conv.lastMessageAt);
            const isUnread = conv.unreadCount > 0;
            const isOnline = conv.peer.showActivityStatus && conv.peer.online;
            const isActive = activeConversationId === conv.id;
            const isPinned = pinnedSet.has(conv.id);

            return (
              <div key={conv.id} className={`${s.rowWrap} ${isActive ? s.rowActive : ''}`} onContextMenu={(e) => openContextMenu(e, conv.id)}>
                <button type="button" className={s.rowBtn} onClick={() => onSelectConversation(conv.id)} aria-current={isActive ? 'page' : undefined}>
                  <div className={s.avatarBox}>
                    {conv.peer.avatarUrl ? (
                      <img src={conv.peer.avatarUrl} alt={displayName} className={s.avatarImg} loading="lazy" />
                    ) : (
                      <span className={s.avatarFallback}>{displayName.slice(0, 2).toUpperCase()}</span>
                    )}
                    {isOnline && <span className={s.onlineDot} aria-label={tr('messages.online')} />}
                  </div>

                  <div className={s.rowBody}>
                    <span className={`${s.rowName} ${isUnread ? s.rowNameUnread : ''}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <span>{displayName}</span>
                      {isPinned && <Pin size={12} strokeWidth={2} style={{ color: 'var(--accent)' }} aria-label={tr('messages.pinnedLabel')} />}
                      {conv.mutedAt && <BellOff size={12} strokeWidth={2} style={{ color: 'var(--muted)' }} />}
                    </span>
                    <span className={`${s.rowPreviewLine} ${isUnread ? s.rowPreviewUnread : ''}`}>
                      {preview}{age ? ` · ${age}` : ''}
                    </span>
                  </div>
                </button>

                <div className={s.rowTrailing}>
                  {isUnread && <span className={s.unreadDot} aria-label="Unread" />}
                  <button
                    type="button"
                    className={`${s.menuTrigger} ${menuOpenId === conv.id ? s.menuOpenTrigger : ''}`}
                    aria-label="Conversation actions"
                    onClick={(e) => openContextMenu(e, conv.id)}
                  >
                    <MoreHorizontal size={16} strokeWidth={2} />
                  </button>
                </div>

                {menuOpenId === conv.id && (
                  <div className={s.contextMenu} role="menu" onClick={(e) => e.stopPropagation()}>
                    <button type="button" role="menuitem" className={s.menuItem} onClick={() => { setMenuOpenId(null); onTogglePin(conv); }}>
                      {isPinned ? tr('messages.unpinChat') : tr('messages.pinChat')}
                    </button>
                    <button type="button" role="menuitem" className={s.menuItem} onClick={() => { setMenuOpenId(null); onMarkUnread(conv); }}>
                      {tr('messages.markUnread')}
                    </button>
                    <button type="button" role="menuitem" className={s.menuItem} onClick={() => { setMenuOpenId(null); onToggleMute(conv); }}>
                      {conv.mutedAt ? tr('messages.unmute') : tr('messages.mute')}
                    </button>
                    <button type="button" role="menuitem" className={s.menuItem} onClick={() => { setMenuOpenId(null); onToggleArchive(conv); }}>
                      {conv.archivedAt ? tr('messages.unarchiveChat') : tr('messages.archiveChat')}
                    </button>
                    <button type="button" role="menuitem" className={`${s.menuItem} ${s.menuItemDanger}`} onClick={() => { setMenuOpenId(null); onDeleteChat(conv); }}>
                      {tr('messages.deleteChat')}
                    </button>
                    <button type="button" role="menuitem" className={`${s.menuItem} ${s.menuItemDanger}`} onClick={() => { setMenuOpenId(null); onBlockUser(conv); }}>
                      {tr('messages.blockUser')}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}

        {hasMore && (
          <button type="button" className={s.loadMoreBtn} disabled={loadingMore} onClick={onLoadMore}>
            {loadingMore ? '…' : tr('messages.loadMoreChats')}
          </button>
        )}
      </div>

      {folder === 'inbox' && (
        <div className={s.footerBar}>
          <button type="button" className={s.archivedLink} onClick={() => onFolderChange('archived')}>
            {tr('messages.viewArchivedLink')}
          </button>
        </div>
      )}
    </aside>
  );
}
