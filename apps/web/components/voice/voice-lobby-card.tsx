'use client';

import { Flame, Headphones, Lock, Mic, Radio, Users } from 'lucide-react';
import type { VoiceRoomSummaryDto } from '../../lib/voice-api';
import { getRoomBackgroundGradient } from '../../lib/voice-catalog';
import s from './voice-lobby.module.css';

export function VoiceLobbyCard({
  room,
  onEnter,
}: {
  room: VoiceRoomSummaryDto;
  onEnter: (room: VoiceRoomSummaryDto) => void;
}) {
  return (
    <article
      className={s.roomCard}
      data-testid={`voice-lobby-card-${room.id}`}
      data-room-type={room.roomType}
    >
      <div className={s.cardBanner} style={{ background: getRoomBackgroundGradient(room.background) }}>
        <div className={s.cardTopRow}>
          <span className={`${s.typePill} ${room.roomType === 'CIRCLE' ? s.circlePill : ''}`}>
            <Radio size={11} aria-hidden="true" />
            {room.roomType === 'CIRCLE' ? 'Circle · 5♂ / 5♀' : 'Open Seats'}
          </span>
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            {room.requiresPasscode && (
              <span className={s.typePill} title="Passcode protected"><Lock size={11} /> PIN</span>
            )}
            <span className={s.typePill}>
              <Flame size={11} color="#fbbf24" /> {room.popularityScore.toLocaleString()}
            </span>
          </span>
        </div>

        <div className={s.ownerRow}>
          <div className={s.ownerAvatar}>
            {room.owner.avatarUrl ? (
              <img src={room.owner.avatarUrl} alt={room.owner.displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              room.owner.displayName.slice(0, 1).toUpperCase()
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 className={s.cardTitle} title={room.title}>{room.title}</h3>
            <p className={s.cardTopic} title={room.topic || `Hosted by ${room.owner.displayName}`}>
              {room.owner.levelEmoji} {room.owner.displayName} · {room.topic || room.language.toUpperCase()}
            </p>
          </div>
        </div>
      </div>

      <div className={s.cardBody}>
        <div className={s.seatedBadgesRow}>
          {room.seatedBadges.slice(0, 4).map((b) => (
            <span key={b.profileId} className={s.speakerChip}>
              <span>{b.levelEmoji}</span>
              <span>{b.displayName}</span>
            </span>
          ))}
          {room.tags.slice(0, 2).map((t) => (
            <span key={t} className={s.speakerChip} style={{ color: '#5eead4' }}>#{t}</span>
          ))}
        </div>

        <div className={s.metaFooter}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Mic size={13} color="#2dd4bf" /> {room.seatedCount}/{room.totalSeats} seats
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Headphones size={13} color="#fbbf24" /> {room.listenerCount} in room
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textTransform: 'uppercase' }}>
            <Users size={12} /> {room.language}
          </span>
        </div>

        <button
          type="button"
          className={s.joinRoomBtn}
          onClick={() => onEnter(room)}
          data-testid={`voice-card-enter-${room.id}`}
        >
          Enter Room
        </button>
      </div>
    </article>
  );
}
