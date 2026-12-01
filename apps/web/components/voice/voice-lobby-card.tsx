'use client';

import { Crown, Flame, Globe, Lock, Sparkles, Users } from 'lucide-react';
import type { VoiceRoomSummaryDto } from '../../lib/voice-api';
import { getRoomBackgroundGradient, VOICE_MAX_ROOM_USERS } from '../../lib/voice-catalog';
import sol from './voice-solaris.module.css';

export function VoiceLobbyCard({
  room,
  onEnter,
}: {
  room: VoiceRoomSummaryDto;
  onEnter: (room: VoiceRoomSummaryDto) => void;
}) {
  const filled = Math.min(VOICE_MAX_ROOM_USERS, Math.max(0, room.listenerCount));
  const isFull = filled >= VOICE_MAX_ROOM_USERS;

  return (
    <article
      className={sol.hallCard}
      data-testid={`voice-lobby-card-${room.id}`}
      data-room-slots={`${filled}/${VOICE_MAX_ROOM_USERS}`}
    >
      <div
        className={sol.hallCardHeader}
        style={{
          background: `${getRoomBackgroundGradient(room.background)}`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(9,10,15,0.68)',
              border: '1px solid rgba(229,184,105,0.34)',
              fontSize: '0.68rem',
              fontWeight: 800,
              color: '#f7dba0',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            <Sparkles size={11} /> 3D Hall
          </span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {room.requiresPasscode && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 9px',
                  borderRadius: 999,
                  background: 'rgba(9,10,15,0.68)',
                  border: '1px solid rgba(245,239,230,0.2)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                }}
              >
                <Lock size={11} /> PIN
              </span>
            )}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 9px',
                borderRadius: 999,
                background: 'rgba(9,10,15,0.68)',
                border: '1px solid rgba(229,184,105,0.3)',
                fontSize: '0.72rem',
                fontWeight: 800,
                color: '#f7dba0',
              }}
            >
              <Flame size={12} color="#e5b869" /> {room.popularityScore.toLocaleString()}
            </span>
          </div>
        </div>

        <div>
          <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#f5efe6', letterSpacing: '-0.01em' }} title={room.title}>
            {room.title}
          </h3>
          <p style={{ margin: '5px 0 0', fontSize: '0.8rem', color: 'rgba(245,239,230,0.78)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Crown size={13} color="#e5b869" />
            <span>Leader: <strong>{room.owner.displayName}</strong> · Lv.{room.owner.level}</span>
          </p>
        </div>
      </div>

      <div className={sol.hallCardBody}>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(245,239,230,0.68)', minHeight: 20 }}>
          {room.topic || 'Open penthouse conversation — walk in, mingle, or take a lounge sofa.'}
        </p>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 9px',
              borderRadius: 999,
              background: 'rgba(20,32,56,0.75)',
              border: '1px solid rgba(229,184,105,0.2)',
              fontSize: '0.7rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: '#f5efe6',
            }}
          >
            <Globe size={11} color="#e5b869" /> {room.language}
          </span>
          {room.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                background: 'rgba(229,184,105,0.1)',
                border: '1px solid rgba(229,184,105,0.22)',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#f7dba0',
              }}
            >
              #{t}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'grid', gap: 5 }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: isFull ? '#fca5a5' : '#f7dba0', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Users size={13} /> {filled} / {VOICE_MAX_ROOM_USERS} Players
            </span>
            <div className={sol.slotPips} aria-label={`${filled} of ${VOICE_MAX_ROOM_USERS} slots filled`}>
              {Array.from({ length: VOICE_MAX_ROOM_USERS }, (_, idx) => (
                <span key={idx} className={`${sol.slotPip} ${idx < filled ? sol.slotPipFilled : ''}`} />
              ))}
            </div>
          </div>

          <button
            type="button"
            className={sol.goldBtn}
            disabled={isFull}
            onClick={() => onEnter(room)}
            data-testid={`voice-card-enter-${room.id}`}
          >
            {isFull ? 'Hall Full' : 'Enter Hall'}
          </button>
        </div>
      </div>
    </article>
  );
}
