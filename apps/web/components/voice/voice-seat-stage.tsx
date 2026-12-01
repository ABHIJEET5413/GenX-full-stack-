'use client';

import { Crown, Flame, Heart, Lock, Mic, MicOff, Plus, WifiOff } from 'lucide-react';
import type { VoiceRoomDetailDto, VoiceSeatDto } from '../../lib/voice-api';
import type { VoiceGender } from '../../lib/voice-catalog';
import s from './voice-seat-stage.module.css';

// True geometric circle coordinates (% of circleArena):
// Left 5 seats (1..5): Male side; Right 5 seats (6..10): Female side
const CIRCLE_POSITIONS: Record<number, { leftPct: number; topPct: number }> = {
  1: { leftPct: 24, topPct: 14 },
  2: { leftPct: 11, topPct: 33 },
  3: { leftPct: 9, topPct: 55 },
  4: { leftPct: 16, topPct: 77 },
  5: { leftPct: 33, topPct: 90 },
  6: { leftPct: 76, topPct: 14 },
  7: { leftPct: 89, topPct: 33 },
  8: { leftPct: 91, topPct: 55 },
  9: { leftPct: 84, topPct: 77 },
  10: { leftPct: 67, topPct: 90 },
};

function SeatNode({
  seat,
  isSpeaking,
  expressionEmoji,
  onClick,
}: {
  seat: VoiceSeatDto;
  isSpeaking: boolean;
  expressionEmoji?: string | undefined;
  onClick: (seat: VoiceSeatDto) => void;
}) {
  const occ = seat.occupant;
  const genderClass = seat.genderRule === 'MALE' ? s.seatMale : seat.genderRule === 'FEMALE' ? s.seatFemale : '';
  const seatTitle = occ
    ? occ.displayName
    : seat.isHostSeat
      ? 'Host'
      : seat.isPartnerSeat
        ? 'Partner Seat'
        : seat.locked
          ? 'Locked'
          : seat.genderRule === 'MALE'
            ? `Seat ${seat.seatIndex} ♂`
            : seat.genderRule === 'FEMALE'
              ? `Seat ${seat.seatIndex} ♀`
              : `Seat ${seat.seatIndex}`;

  return (
    <button
      type="button"
      className={`${s.seatBtn} ${seat.isHostSeat ? s.seatHost : ''} ${seat.isPartnerSeat ? s.seatPartner : ''} ${genderClass} ${seat.locked ? s.seatLocked : ''} ${isSpeaking ? s.seatSpeaking : ''}`}
      onClick={() => onClick(seat)}
      data-testid={`voice-seat-${seat.seatIndex}`}
      data-seat-occupied={occ ? 'true' : 'false'}
      data-seat-locked={seat.locked ? 'true' : 'false'}
      data-seat-gender={seat.genderRule}
      aria-label={`${seatTitle}${occ ? ` Level ${occ.level}` : ''}`}
    >
      <div className={s.seatAvatarWrap}>
        {expressionEmoji && <span className={s.seatExprBubble} data-testid={`voice-seat-expr-${seat.seatIndex}`}>{expressionEmoji}</span>}

        {occ ? (
          occ.avatarUrl ? (
            <img src={occ.avatarUrl} alt={occ.displayName} className={s.seatAvatarImg} />
          ) : (
            <span className={s.seatInitial}>{occ.displayName.slice(0, 1).toUpperCase()}</span>
          )
        ) : seat.locked ? (
          <Lock size={20} color="#fca5a5" />
        ) : seat.isPartnerSeat ? (
          <Heart size={20} color="#f9a8d4" />
        ) : seat.isHostSeat ? (
          <Crown size={22} color="#fbbf24" />
        ) : (
          <Plus size={18} color="rgba(226,232,240,0.62)" />
        )}

        {occ && (
          <span className={s.seatLevelPill} title={`Lv.${occ.level} ${occ.levelName}`}>
            {occ.levelEmoji}
          </span>
        )}

        {occ && (
          <span className={s.seatMicCorner}>
            {seat.disconnectedGrace ? (
              <WifiOff size={11} color="#fbbf24" />
            ) : seat.micOn && !seat.mutedByHost ? (
              <Mic size={11} color="#2dd4bf" />
            ) : (
              <MicOff size={11} color={seat.mutedByHost ? '#f87171' : '#94a3b8'} />
            )}
          </span>
        )}
      </div>

      <span className={s.seatLabel}>{seatTitle}</span>
      {occ && (
        <span className={s.seatSub}>
          {seat.isHostSeat ? 'Host' : seat.isPartnerSeat ? 'Partner' : `Lv.${occ.level}`}
        </span>
      )}
    </button>
  );
}

export function VoiceSeatStage({
  room,
  myGender,
  speakingProfileIds,
  expressionsByProfile,
  onSelectSeat,
}: {
  room: VoiceRoomDetailDto;
  myGender: VoiceGender;
  speakingProfileIds: string[];
  expressionsByProfile: Record<string, string>;
  onSelectSeat: (seat: VoiceSeatDto) => void;
}) {
  const hostSeat = room.seats.find((st) => st.isHostSeat) ?? null;
  const partnerSeat = room.seats.find((st) => st.isPartnerSeat) ?? null;
  const guestSeats = room.seats.filter((st) => !st.isHostSeat && !st.isPartnerSeat).sort((a, b) => a.seatIndex - b.seatIndex);

  const hostPartnerBonded = Boolean(
    hostSeat?.occupant &&
      partnerSeat?.occupant &&
      room.activeBondPairs.some(
        (b) =>
          (b.profileAId === hostSeat.occupant!.profileId && b.profileBId === partnerSeat.occupant!.profileId) ||
          (b.profileBId === hostSeat.occupant!.profileId && b.profileAId === partnerSeat.occupant!.profileId),
      ),
  );
  const topBond = room.activeBondPairs[0] ?? null;

  const isSpeaking = (seat: VoiceSeatDto) =>
    Boolean(seat.occupant && seat.micOn && !seat.mutedByHost && speakingProfileIds.includes(seat.occupant.profileId));

  return (
    <div className={s.stageWrap} data-testid="voice-seat-stage" data-room-type={room.roomType}>
      {/* Host Crown + Optional Partner Co-Seat */}
      <div className={s.crownRow}>
        {hostSeat && (
          <SeatNode
            seat={hostSeat}
            isSpeaking={isSpeaking(hostSeat)}
            expressionEmoji={hostSeat.occupant ? expressionsByProfile[hostSeat.occupant.profileId] : undefined}
            onClick={onSelectSeat}
          />
        )}
        {hostPartnerBonded && topBond && (
          <span className={s.bondBridge} data-testid="voice-partner-bond-beam">
            {topBond.bondTierEmoji} Bonded · T{topBond.bondTier}
          </span>
        )}
        {partnerSeat && (
          <SeatNode
            seat={partnerSeat}
            isSpeaking={isSpeaking(partnerSeat)}
            expressionEmoji={partnerSeat.occupant ? expressionsByProfile[partnerSeat.occupant.profileId] : undefined}
            onClick={onSelectSeat}
          />
        )}
      </div>

      {room.roomType === 'CIRCLE' ? (
        <>
          <div className={s.circleArena} data-testid="voice-circle-arena">
            <div className={s.circleOrbitRing} />
            <span className={s.circleArcLabelLeft}>♂ Male Seats</span>
            <span className={s.circleArcLabelRight}>♀ Female Seats</span>
            <div className={s.circleCenter}>
              <Flame size={18} color="#fbbf24" />
              <span style={{ fontWeight: 900, fontSize: '0.88rem', color: '#fef08a' }}>{room.popularityScore.toLocaleString()}</span>
              <span style={{ fontSize: '0.62rem', color: '#5eead4', fontWeight: 700 }}>POPULARITY</span>
              {topBond && <span style={{ fontSize: '0.62rem', color: '#f9a8d4' }}>{topBond.bondTierEmoji} {room.activeBondPairs.length} Bond</span>}
            </div>

            {guestSeats.map((seat) => {
              const pos = CIRCLE_POSITIONS[seat.seatIndex] ?? { leftPct: 50, topPct: 50 };
              return (
                <div
                  key={seat.seatIndex}
                  className={s.circleSeatAnchor}
                  style={{ left: `${pos.leftPct}%`, top: `${pos.topPct}%` }}
                >
                  <SeatNode
                    seat={seat}
                    isSpeaking={isSpeaking(seat)}
                    expressionEmoji={seat.occupant ? expressionsByProfile[seat.occupant.profileId] : undefined}
                    onClick={onSelectSeat}
                  />
                </div>
              );
            })}
          </div>
          {(myGender === 'NON_BINARY' || myGender === 'PREFER_NOT_TO_SAY') && (
            <div className={s.inclusiveHint} data-testid="voice-circle-inclusive-banner">
              Circle guest seats are split 5♂ / 5♀. You are always welcome here as a listener, chatter, gifter, room host, or in Open Seats rooms!
            </div>
          )}
        </>
      ) : (
        <div className={s.openGrid} data-testid="voice-open-seats-grid">
          {guestSeats.map((seat) => (
            <SeatNode
              key={seat.seatIndex}
              seat={seat}
              isSpeaking={isSpeaking(seat)}
              expressionEmoji={seat.occupant ? expressionsByProfile[seat.occupant.profileId] : undefined}
              onClick={onSelectSeat}
            />
          ))}
        </div>
      )}
    </div>
  );
}
