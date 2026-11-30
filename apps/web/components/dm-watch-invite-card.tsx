'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Check, Clock, Play, Tv, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { watchApi, type WatchInviteCardMeta, type WatchInviteStatus } from '../lib/watch-api';
import { youtubeThumbUrl } from '../lib/watch-sync';
import { useLocale } from './app-providers';
import s from './dm-watch-invite-card.module.css';

export function parseWatchInviteMeta(raw: Record<string, unknown> | null | undefined): WatchInviteCardMeta | null {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.inviteId !== 'string' || typeof raw.partyId !== 'string') return null;
  const statusRaw = typeof raw.status === 'string' ? raw.status : 'PENDING';
  const status: WatchInviteStatus =
    statusRaw === 'ACCEPTED' || statusRaw === 'IGNORED' || statusRaw === 'EXPIRED' || statusRaw === 'ROOM_ENDED'
      ? statusRaw
      : 'PENDING';
  return {
    inviteId: raw.inviteId,
    partyId: raw.partyId,
    roomTitle: typeof raw.roomTitle === 'string' ? raw.roomTitle : 'Watch Together',
    videoTitle: typeof raw.videoTitle === 'string' ? raw.videoTitle : 'YouTube Video',
    videoId: typeof raw.videoId === 'string' ? raw.videoId : null,
    hostId: typeof raw.hostId === 'string' ? raw.hostId : '',
    hostUsername: typeof raw.hostUsername === 'string' ? raw.hostUsername : 'friend',
    hostName: typeof raw.hostName === 'string' ? raw.hostName : 'Friend',
    status,
    expiresAt: typeof raw.expiresAt === 'string' ? raw.expiresAt : '',
  };
}

export function DmWatchInviteCard({
  meta,
  isMine,
  onStatusUpdated,
}: {
  meta: WatchInviteCardMeta;
  isMine: boolean;
  onStatusUpdated?: (inviteId: string, status: WatchInviteStatus) => void;
}) {
  const router = useRouter();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [localStatus, setLocalStatus] = useState<WatchInviteStatus | null>(null);
  const [busy, setBusy] = useState<'ACCEPT' | 'IGNORE' | null>(null);
  const [thumbFailed, setThumbFailed] = useState(false);

  const rawStatus = localStatus ?? meta.status;
  const isExpiredByClock =
    rawStatus === 'PENDING' && Boolean(meta.expiresAt) && !Number.isNaN(Date.parse(meta.expiresAt)) && Date.now() > Date.parse(meta.expiresAt);
  const status: WatchInviteStatus = isExpiredByClock ? 'EXPIRED' : rawStatus;
  const thumb = youtubeThumbUrl(meta.videoId);

  const handleAction = async (action: 'ACCEPT' | 'IGNORE') => {
    if (busy || status !== 'PENDING') return;
    setBusy(action);
    try {
      const res = await watchApi.respondInvite(meta.inviteId, action);
      const nextStatus = res.invite.status;
      setLocalStatus(nextStatus);
      onStatusUpdated?.(meta.inviteId, nextStatus);
      if (action === 'ACCEPT' && nextStatus === 'ACCEPTED') {
        router.push(`/watch?room=${encodeURIComponent(meta.partyId)}`);
      }
    } catch (error: unknown) {
      const msg = formatApiError(error);
      if (/ended/i.test(msg)) {
        setLocalStatus('ROOM_ENDED');
        onStatusUpdated?.(meta.inviteId, 'ROOM_ENDED');
      } else if (/expired/i.test(msg)) {
        setLocalStatus('EXPIRED');
        onStatusUpdated?.(meta.inviteId, 'EXPIRED');
      }
      addToast('error', msg || tr('watch.roomEndedTitle'));
    } finally {
      setBusy(null);
    }
  };

  const statusLabel =
    status === 'ACCEPTED'
      ? tr('watch.inviteStatusJoined')
      : status === 'IGNORED'
        ? tr('watch.inviteStatusIgnored')
        : status === 'EXPIRED'
          ? tr('watch.inviteStatusExpired')
          : status === 'ROOM_ENDED'
            ? tr('watch.inviteStatusEnded')
            : tr('watch.inviteSentBadge');

  return (
    <div className={s.card} data-testid={`watch-invite-card-${meta.inviteId}`} data-invite-status={status}>
      <div className={s.thumbWrap}>
        {thumb && !thumbFailed ? (
          <img src={thumb} alt={meta.videoTitle} className={s.thumbImg} onError={() => setThumbFailed(true)} />
        ) : (
          <Tv size={32} color="rgba(255,255,255,0.65)" aria-hidden="true" />
        )}
        <span className={s.thumbBadge}>
          <Tv size={11} aria-hidden="true" />
          {tr('nav.watchTogether')}
        </span>
      </div>

      <div className={s.body}>
        <div className={s.headline}>{tr('watch.inviteCardTitle', { name: meta.hostName })}</div>
        <div className={s.meta}>
          <span className={s.roomTitle}>{meta.roomTitle}</span>
          <span className={s.videoTitle}>{meta.videoTitle}</span>
        </div>

        {status === 'PENDING' && !isMine ? (
          <div className={s.actions}>
            <button
              type="button"
              className={s.joinBtn}
              disabled={busy !== null}
              onClick={() => void handleAction('ACCEPT')}
              data-testid={`watch-invite-join-${meta.inviteId}`}
            >
              <Play size={13} fill="currentColor" aria-hidden="true" />
              {tr('watch.inviteJoin')}
            </button>
            <button
              type="button"
              className={s.ignoreBtn}
              disabled={busy !== null}
              onClick={() => void handleAction('IGNORE')}
              data-testid={`watch-invite-ignore-${meta.inviteId}`}
            >
              <X size={13} aria-hidden="true" />
              {tr('watch.inviteIgnore')}
            </button>
          </div>
        ) : (
          <div className={s.statusRow}>
            <span
              className={`${s.statusPill} ${status === 'ACCEPTED' ? s.statusAccepted : ''} ${
                status === 'ROOM_ENDED' || status === 'EXPIRED' ? s.statusEnded : ''
              }`}
              data-testid={`watch-invite-status-${meta.inviteId}`}
            >
              {status === 'ACCEPTED' ? <Check size={12} aria-hidden="true" /> : <Clock size={12} aria-hidden="true" />}
              {statusLabel}
            </span>
            {(status === 'ACCEPTED' || (isMine && status === 'PENDING')) && (
              <Link href={`/watch?room=${encodeURIComponent(meta.partyId)}`} className={s.rejoinLink}>
                {tr('watch.inviteJoin')} →
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
