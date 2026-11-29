'use client';

import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Check, Link2, X } from 'lucide-react';
import { Button, Modal, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import { socialApi } from '../../lib/social-api';
import type { ShareRecipientDto } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import s from './share-modal.module.css';

export function ShareModal({
  open,
  postId,
  onClose,
}: {
  open: boolean;
  postId: string;
  onClose: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [recipients, setRecipients] = useState<ShareRecipientDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<ShareRecipientDto[]>([]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      setQuery('');
      setSelected([]);
      setMessage('');
      return;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      void socialApi
        .getShareRecipients(query.trim(), { signal: controller.signal })
        .then((res) => {
          if (controller.signal.aborted) return;
          setRecipients(res.items);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setRecipients([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, query ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [open, query]);

  const toggleRecipient = (rec: ShareRecipientDto) => {
    setSelected((prev) => {
      if (prev.some((x) => x.id === rec.id)) {
        return prev.filter((x) => x.id !== rec.id);
      }
      if (prev.length >= 15) {
        addToast('info', 'Select up to 15 recipients at a time.');
        return prev;
      }
      return [...prev, rec];
    });
  };

  const handleCopyLink = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/p/${postId}` : `/p/${postId}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      addToast('success', tr('feed.linkCopied'));
      onClose();
    } catch {
      addToast('error', tr('feed.postUnavailable'));
    }
  };

  const handleSend = async () => {
    if (selected.length === 0 || sending) return;
    setSending(true);
    try {
      const res = await socialApi.sharePost(
        postId,
        selected.map((x) => x.id),
        message.trim() || undefined,
      );
      addToast(
        'success',
        res.sentCount === 1
          ? tr('feed.shareSentSingleToast')
          : tr('feed.shareSentToast', { count: res.sentCount }),
      );
      onClose();
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={tr('feed.shareTitle')} size="sm">
      <div className={s.wrap}>
        <div className={s.toBar}>
          <span className={s.toLabel}>{tr('feed.shareTo')}</span>
          {selected.map((item) => (
            <span key={item.id} className={s.chip}>
              @{item.username}
              <button
                type="button"
                className={s.chipRemove}
                aria-label={`Remove ${item.username}`}
                onClick={() => toggleRecipient(item)}
              >
                <X size={13} strokeWidth={2} />
              </button>
            </span>
          ))}
          <input
            className={s.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('feed.shareSearchPlaceholder')}
            aria-label={tr('feed.shareSearchPlaceholder')}
          />
        </div>

        <div className={s.listWrap} role="listbox" aria-label={tr('feed.shareTitle')}>
          {loading && recipients.length === 0 ? (
            <div className={s.stateMsg}>
              <Spinner size="sm" />
            </div>
          ) : recipients.length === 0 ? (
            <div className={s.stateMsg}>{tr('feed.shareNoResults')}</div>
          ) : (
            recipients.map((rec) => {
              const checked = selected.some((x) => x.id === rec.id);
              const initial = (rec.name || rec.username || 'G').slice(0, 1).toUpperCase();
              return (
                <button
                  key={rec.id}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  className={s.recipientRow}
                  onClick={() => toggleRecipient(rec)}
                >
                  {rec.avatarUrl ? (
                    <img src={rec.avatarUrl} alt={rec.username} width={44} height={44} className={s.avatarImg} loading="lazy" />
                  ) : (
                    <span className={s.avatarFallback}>{initial}</span>
                  )}
                  <div className={s.infoCol}>
                    <span className={s.nameLine}>
                      <span>{rec.name || rec.username}</span>
                      {rec.verified && <BadgeCheck size={14} strokeWidth={2} className={s.verifiedIcon} aria-label="Verified" />}
                    </span>
                    <span className={s.usernameSub}>@{rec.username}</span>
                  </div>
                  <span className={`${s.checkCircle} ${checked ? s.checkCircleSelected : ''}`} aria-hidden="true">
                    {checked && <Check size={14} strokeWidth={2.5} />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className={s.bottomBox}>
          <input
            className={s.noteInput}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
            placeholder={tr('feed.shareMessagePlaceholder')}
            aria-label={tr('feed.shareMessagePlaceholder')}
          />
          <div className={s.footerRow}>
            <button type="button" className={s.copyBtn} onClick={() => void handleCopyLink()}>
              <Link2 size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{tr('feed.copyLink')}</span>
            </button>
            <Button
              type="button"
              variant="primary"
              fullWidth
              disabled={selected.length === 0 || sending}
              loading={sending}
              onClick={() => void handleSend()}
            >
              {selected.length > 1
                ? tr('feed.shareSendToCount', { count: selected.length })
                : tr('feed.shareSend')}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
