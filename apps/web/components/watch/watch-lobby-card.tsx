'use client';

import { useState } from 'react';
import { Globe, Lock, Mic, Play, Tv, Users, X } from 'lucide-react';
import type { WatchPartySummaryDto } from '../../lib/watch-api';
import { youtubeThumbUrl } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import s from './watch-lobby.module.css';

function formatLiveDuration(createdAtIso: string): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(createdAtIso).getTime()) / 60_000));
  if (diffMin < 1) return 'Just started';
  if (diffMin < 60) return `${diffMin}m`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return `${h}h ${m}m`;
}

export function WatchLobbyCard({
  room,
  variant,
  busy,
  onJoin,
  onIgnore,
  onEndMine,
}: {
  room: WatchPartySummaryDto;
  variant: 'invited' | 'mine' | 'friends' | 'public';
  busy?: boolean;
  onJoin: (room: WatchPartySummaryDto) => void;
  onIgnore?: (inviteId: string) => void;
  onEndMine?: (partyId: string) => void;
}) {
  const { tr } = useLocale();
  const [thumbBroken, setThumbBroken] = useState(false);
  const thumb = youtubeThumbUrl(room.videoId);
  const maxP = room.limits?.maxParticipants ?? 12;
  const previews = room.participantPreviews?.length ? room.participantPreviews : [room.host];

  const privacyLabel =
    room.privacy === 'PUBLIC'
      ? tr('watch.privacyPublic')
      : room.privacy === 'FRIENDS'
        ? tr('watch.privacyFriends')
        : tr('watch.privacyPrivate');

  return (
    <article
      className={`${s.roomCard} ${variant === 'invited' ? s.invitedCard : ''}`}
      data-testid={`watch-lobby-card-${variant}-${room.id}`}
      data-room-privacy={room.privacy}
    >
      <div className={s.thumbWrap}>
        {thumb && !thumbBroken ? (
          <img
            src={thumb}
            alt={room.videoTitle}
            className={s.thumbImg}
            loading="lazy"
            onError={() => setThumbBroken(true)}
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth > 0 && e.currentTarget.naturalWidth <= 120) {
                setThumbBroken(true);
              }
            }}
          />
        ) : (
          <div className={s.thumbFallback} aria-hidden="true">
            <Tv size={26} />
          </div>
        )}
        <div className={s.thumbScrim} />

        <div className={s.thumbTopRow}>
          <span className={s.badgeGroup}>
            <span className={`${s.pillDark} ${s.pillLive}`}>
              <span className={s.liveDot} style={{ width: 6, height: 6, background: '#fff' }} />
              LIVE · {formatLiveDuration(room.createdAt)}
            </span>
            {room.activeMicCount > 0 && (
              <span className={`${s.pillDark} ${s.pillVoice}`} title="Voice active">
                <Mic size={11} aria-hidden="true" /> {room.activeMicCount}
              </span>
            )}
          </span>
          <span className={s.pillDark}>
            <Users size={11} aria-hidden="true" /> {room.memberCount}/{maxP}
          </span>
        </div>

        <div className={s.thumbBottomRow}>
          <div className={s.avatarStack} aria-label={`${room.memberCount} watching`}>
            {previews.slice(0, 4).map((p) =>
              p.avatarUrl ? (
                <img key={p.userId} src={p.avatarUrl} alt={p.displayName} className={s.avatarChip} />
              ) : (
                <span key={p.userId} className={s.avatarChip} title={p.displayName}>
                  {(p.displayName || p.username).slice(0, 1).toUpperCase()}
                </span>
              ),
            )}
            {room.memberCount > 4 && (
              <span className={s.avatarChip} style={{ background: 'rgba(15,16,28,0.92)' }}>
                +{room.memberCount - 4}
              </span>
            )}
          </div>
          <span className={s.pillDark}>
            {room.privacy === 'PUBLIC' ? (
              <Globe size={11} aria-hidden="true" />
            ) : room.privacy === 'FRIENDS' ? (
              <Users size={11} aria-hidden="true" />
            ) : (
              <Lock size={11} aria-hidden="true" />
            )}
            {privacyLabel}
          </span>
        </div>
      </div>

      <div className={s.cardBody}>
        <h3 className={s.cardRoomTitle} title={room.title}>{room.title}</h3>
        <p className={s.cardVideoTitle} title={room.videoTitle}>{room.videoTitle}</p>

        <div className={s.cardMetaRow}>
          <span>{tr('watch.hostedBy')} <strong>{room.host?.displayName || room.host?.username || 'Host'}</strong></span>
          {room.language && <span>{room.language.toUpperCase()}</span>}
        </div>

        {room.tags?.length > 0 && (
          <div className={s.tagsRow}>
            {room.tags.slice(0, 3).map((tag) => (
              <span key={tag} className={s.tagPill}>#{tag}</span>
            ))}
          </div>
        )}

        <div className={s.cardActions}>
          <button
            type="button"
            className={s.joinBtn}
            disabled={busy}
            onClick={() => onJoin(room)}
            data-testid={`watch-card-join-${room.id}`}
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            {variant === 'mine' ? tr('watch.reopenRoom') : tr('watch.inviteJoin')}
          </button>

          {variant === 'invited' && room.myInviteId && onIgnore && (
            <button
              type="button"
              className={s.ghostBtn}
              disabled={busy}
              onClick={() => onIgnore(room.myInviteId!)}
              data-testid={`watch-card-ignore-${room.id}`}
            >
              <X size={14} aria-hidden="true" />
              {tr('watch.inviteIgnore')}
            </button>
          )}

          {variant === 'mine' && onEndMine && (
            <button
              type="button"
              className={s.ghostBtn}
              disabled={busy}
              onClick={() => onEndMine(room.id)}
              data-testid={`watch-card-end-${room.id}`}
            >
              {tr('watch.endShort')}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
