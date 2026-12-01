'use client';

import { Coins, Gift, Hand, Mic, MicOff, Smile, Users } from 'lucide-react';
import type { VoiceRoomDetailDto, VoiceSeatDto } from '../../lib/voice-api';
import { VOICE_SEAT_EXPRESSIONS, type VoiceExpressionId } from '../../lib/voice-catalog';
import s from './voice-room-stage.module.css';

export function VoiceRoomDock({
  room,
  mySeat,
  isStaff,
  micOn,
  micBusy,
  coinBalance,
  exprOpen,
  onQuickSeat,
  onToggleMic,
  onToggleExpr,
  onSendExpression,
  onOpenMembers,
  onOpenMissions,
  onOpenGifts,
}: {
  room: VoiceRoomDetailDto;
  mySeat: VoiceSeatDto | null;
  isStaff: boolean;
  micOn: boolean;
  micBusy: boolean;
  coinBalance: number;
  exprOpen: boolean;
  onQuickSeat: () => void;
  onToggleMic: () => void;
  onToggleExpr: () => void;
  onSendExpression: (id: VoiceExpressionId) => void;
  onOpenMembers: () => void;
  onOpenMissions: () => void;
  onOpenGifts: () => void;
}) {
  return (
    <footer className={s.bottomDock}>
      <div className={s.dockGroup}>
        <button
          type="button"
          className={`${s.dockBtn} ${mySeat ? s.dockBtnActive : ''}`}
          onClick={onQuickSeat}
          data-testid="voice-dock-seat-btn"
        >
          <Hand size={15} />
          {mySeat ? `Leave Seat #${mySeat.seatIndex}` : room.seatApprovalRequired && !isStaff ? 'Request Seat' : 'Take Seat'}
        </button>

        {mySeat && (
          <>
            <button
              type="button"
              className={`${s.dockBtn} ${micOn ? s.dockBtnActive : ''}`}
              disabled={micBusy}
              onClick={onToggleMic}
              data-testid="voice-dock-mic-btn"
              data-mic-on={micOn ? 'true' : 'false'}
            >
              {micOn ? <Mic size={15} /> : <MicOff size={15} color={mySeat.mutedByHost ? '#f87171' : undefined} />}
              {mySeat.mutedByHost ? 'Muted by Host' : micOn ? 'Mic On' : 'Mic Off'}
            </button>

            <button
              type="button"
              className={s.dockBtn}
              onClick={onToggleExpr}
              data-testid="voice-dock-expr-btn"
            >
              <Smile size={15} /> React
            </button>
          </>
        )}
      </div>

      <div className={s.dockGroup}>
        <button type="button" className={s.dockBtn} onClick={onOpenMembers} data-testid="voice-dock-members-btn">
          <Users size={15} /> {room.members.length}
          {isStaff && room.seatRequests.length > 0 && (
            <span style={{ padding: '1px 6px', borderRadius: 999, background: '#fbbf24', color: '#111', fontSize: '0.68rem', fontWeight: 900 }}>
              {room.seatRequests.length}
            </span>
          )}
        </button>

        <button type="button" className={s.dockBtn} onClick={onOpenMissions} data-testid="voice-dock-coins-btn">
          <Coins size={15} color="#fbbf24" /> {coinBalance.toLocaleString()}
        </button>

        <button type="button" className={s.dockGiftBtn} onClick={onOpenGifts} data-testid="voice-dock-gift-btn">
          <Gift size={15} /> Gift
        </button>
      </div>

      {exprOpen && mySeat && (
        <div className={s.exprPopover} data-testid="voice-expr-popover">
          {VOICE_SEAT_EXPRESSIONS.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className={s.exprTile}
              onClick={() => onSendExpression(ex.id)}
              data-testid={`voice-expr-${ex.id}`}
            >
              <span style={{ fontSize: '1.25rem' }}>{ex.emoji}</span>
              <span>{ex.label}</span>
            </button>
          ))}
        </div>
      )}
    </footer>
  );
}
