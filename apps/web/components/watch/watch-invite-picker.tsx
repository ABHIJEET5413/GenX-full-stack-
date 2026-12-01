'use client';

import { useEffect, useState } from 'react';
import { Check, Send, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import { socialApi } from '../../lib/social-api';
import { watchApi, type WatchPartyStateDto } from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import s from './watch-invite-picker.module.css';

type Candidate = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  isRecentChat?: boolean;
};

export function WatchInvitePicker({
  open,
  party,
  onClose,
  onInvited,
}: {
  open: boolean;
  party: WatchPartyStateDto;
  onClose: () => void;
  onInvited: (updatedParty?: WatchPartyStateDto) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');

  const activeIds = new Set(party.members.filter((m) => m.active).map((m) => m.userId));
  const pendingIds = new Set((party.pendingInvites ?? []).filter((i) => i.status === 'PENDING').map((i) => i.inviteeId));
  const remainingSlots = Math.max(0, party.limits.maxParticipants - party.memberCount);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      void socialApi
        .getShareRecipients(query.trim())
        .then((res) => {
          if (!cancelled) setCandidates(res.items ?? []);
        })
        .catch(() => {
          if (!cancelled) setCandidates([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  if (!open) return null;

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < Math.max(1, remainingSlots)
          ? [...prev, id]
          : prev,
    );
  };

  const handleSend = async () => {
    if (selected.length === 0 || sending) return;
    setSending(true);
    setFeedback('');
    try {
      const res = await watchApi.sendInvites(party.id, selected);
      const sentCount = res.delivered ? res.delivered.filter((d) => d.delivered).length : res.invites.length;
      const skippedCount = res.skipped?.length ?? 0;
      if (sentCount > 0) {
        addToast('success', `Sent ${sentCount} Watch Together invite${sentCount > 1 ? 's' : ''} via DM & notifications.`);
      }
      if (skippedCount > 0) {
        const reasons = res.skipped!.map((x) => x.reason).join(', ');
        setFeedback(`Skipped ${skippedCount} recipient(s): ${reasons}`);
      } else {
        setSelected([]);
        onInvited(res.party);
        onClose();
        return;
      }
      setSelected([]);
      onInvited(res.party);
    } catch (err: unknown) {
      setFeedback(formatApiError(err) || 'Could not send invites.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={tr('watch.inviteModalTitle')} data-testid="watch-invite-modal">
      <div className={s.modal}>
        <div className={s.header}>
          <div style={{ display: 'grid', gap: 3 }}>
            <h2 className={s.title}>{tr('watch.inviteModalTitle')}</h2>
            <span style={{ fontSize: '0.73rem', color: 'rgba(241,245,249,0.68)' }}>
              {party.privacy === 'PUBLIC'
                ? 'Public room — anyone can join from the lobby or DM invite'
                : party.privacy === 'FRIENDS'
                  ? 'Friends room — people you follow or invite can join'
                  : 'Private room — only invited people can enter'}
            </span>
          </div>
          <button type="button" className={s.closeBtn} onClick={onClose} aria-label={tr('upload.close')}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className={s.searchWrap}>
          <input
            type="search"
            className={s.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('watch.inviteSearchPlaceholder')}
            autoFocus
            data-testid="watch-invite-search"
          />
        </div>

        {feedback && <div className={s.feedback} role="status">{feedback}</div>}

        <div className={s.list}>
          {!loading && candidates.length === 0 && (
            <div style={{ padding: 24, textAlign: 'center', fontSize: '0.84rem', color: 'rgba(255,255,255,0.6)' }}>
              {tr('watch.inviteNoEligible')}
            </div>
          )}
          {candidates.map((user) => {
            const inRoom = activeIds.has(user.id);
            const invited = pendingIds.has(user.id);
            const checked = selected.includes(user.id);
            const disabled = inRoom || invited || remainingSlots <= 0;
            return (
              <button
                key={user.id}
                type="button"
                className={`${s.row} ${checked ? s.rowSelected : ''}`}
                disabled={disabled}
                onClick={() => toggle(user.id)}
                data-testid={`watch-invite-candidate-${user.username}`}
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className={s.avatar} />
                ) : (
                  <span className={s.avatar}>{(user.name || user.username).slice(0, 1).toUpperCase()}</span>
                )}
                <span className={s.userMeta}>
                  <span className={s.name}>{user.name || user.username}</span>
                  <span className={s.username}>@{user.username}</span>
                </span>
                {inRoom ? (
                  <span className={s.pill}>{tr('watch.inviteStatusJoined')}</span>
                ) : invited ? (
                  <span className={s.pill}>{tr('watch.inviteSentBadge')}</span>
                ) : (
                  <span className={`${s.checkCircle} ${checked ? s.checkActive : ''}`}>
                    {checked && <Check size={13} aria-hidden="true" />}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className={s.footer}>
          <span className={s.capText}>
            {remainingSlots <= 0
              ? tr('watch.inviteRoomFull')
              : `${party.memberCount}/${party.limits.maxParticipants} · ${selected.length} selected`}
          </span>
          <button
            type="button"
            className={s.sendBtn}
            disabled={selected.length === 0 || sending || remainingSlots <= 0}
            onClick={() => void handleSend()}
            data-testid="watch-invite-send-btn"
          >
            <Send size={14} aria-hidden="true" />
            {tr('watch.inviteSendBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
