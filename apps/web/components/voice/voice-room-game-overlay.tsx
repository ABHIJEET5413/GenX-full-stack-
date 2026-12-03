'use client';

import { useEffect, useState } from 'react';
import { Crown, Eye, Flame, LogOut, RefreshCw, Send, Sparkles, UserPlus, Users, XCircle } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceGameChoice, type VoiceGameSpinMode, type VoiceRoomDetailDto } from '../../lib/voice-api';
import sol from './voice-solaris.module.css';

const SAFE_TRUTHS = [
  'What is the funniest misunderstanding you have ever had with a friend?',
  'What song do you secretly sing at full volume when nobody is around?',
  'What is one skill you wish you could learn overnight?',
  'Who in this hall has the best sense of style right now?',
  'What is the most memorable trip or hangout you have ever had?',
];

const SAFE_DARES = [
  'Give a 15-second dramatic movie trailer voiceover for this penthouse hall!',
  'Do your best celebratory emote and compliment the person sitting across from you.',
  'Speak in your fanciest royal announcer accent until the next spin!',
  'Tell a quick two-line joke over voice and try to make at least one person laugh.',
  'Share your honest hot take on the best movie or game of all time in 10 seconds.',
];

/**
 * Interactive Truth & Dare 3D Game Overlay HUD:
 * - Invitation Accept/Decline banner for room members & post-spin re-invites
 * - Turn-by-Turn / Leader-Only bottle spin controls & live spin reveal lock
 * - Truth / Dare choice panel, room-wide prompt input, Leave Game & Spectator banner
 */
export function VoiceRoomGameOverlay({
  room,
  myProfileId,
  onRoomUpdated,
}: {
  room: VoiceRoomDetailDto;
  myProfileId: string;
  onRoomUpdated: (r: VoiceRoomDetailDto) => void;
}) {
  const { addToast } = useToast();
  const game = room.gameState;
  const [busy, setBusy] = useState(false);
  const [promptText, setPromptText] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const spinStartedAt = game?.spinStartedAtMs ?? null;
  const spinDuration = game?.spinDurationMs ?? 3600;
  const isSpinning = Boolean(game?.active && spinStartedAt && nowMs < spinStartedAt + spinDuration);

  useEffect(() => {
    if (!spinStartedAt) return;
    const endAt = spinStartedAt + spinDuration;
    if (Date.now() >= endAt) { setNowMs(Date.now()); return; }
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      const t = Date.now();
      setNowMs(t);
      if (t >= endAt + 120) window.clearInterval(id);
    }, 140);
    return () => window.clearInterval(id);
  }, [spinStartedAt, spinDuration]);

  if (!game || !game.active) return null;

  const isLeader = room.owner.profileId === myProfileId;
  const isSeatedPlayer = game.players.some((p) => p.profileId === myProfileId);
  const isInvited = game.invitedProfileIds.includes(myProfileId) && !isSeatedPlayer;
  const spectatorCount = Math.max(0, room.members.length - game.players.length);
  const spinner = game.players.find((p) => p.profileId === game.currentSpinnerProfileId) ?? null;
  const selected = game.players.find((p) => p.profileId === game.selectedProfileId) ?? null;
  const canSpin =
    game.phase === 'READY_TO_SPIN' &&
    game.players.length >= 2 &&
    ((game.spinMode === 'LEADER_ONLY' && isLeader) || (game.spinMode === 'TURN_BY_TURN' && game.currentSpinnerProfileId === myProfileId));
  const canReinviteNow = isLeader && spectatorCount > 0 && (game.phase === 'WAITING_PLAYERS' || game.phase === 'READY_TO_SPIN');

  const runAction = async (
    payload: Parameters<typeof voiceApi.gameAction>[1],
    successToast?: string,
  ) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await voiceApi.gameAction(room.id, payload);
      onRoomUpdated(res.room);
      if (successToast) addToast('success', successToast);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Game action failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    const text = promptText.trim();
    if (!text) return;
    setPromptText('');
    void runAction({ action: 'SUBMIT_PROMPT', text });
  };

  const fillQuickIdea = (choice: VoiceGameChoice) => {
    const pool = choice === 'TRUTH' ? SAFE_TRUTHS : SAFE_DARES;
    setPromptText(pool[Math.floor(Math.random() * pool.length)]!);
  };

  const nextSpinMode: VoiceGameSpinMode = game.spinMode === 'TURN_BY_TURN' ? 'LEADER_ONLY' : 'TURN_BY_TURN';

  return (
    <>
      {/* Top-Center Compact Truth & Dare Bar */}
      <div
        data-testid="voice-game-hud"
        style={{
          position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)', zIndex: 24,
          display: 'grid', justifyItems: 'center', gap: 5, maxWidth: 'min(490px, calc(100vw - 680px))',
        }}
      >
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center',
            padding: '6px 12px', borderRadius: 12,
            background: 'rgba(14, 17, 26, 0.84)', border: '1px solid rgba(229, 184, 105, 0.42)',
            backdropFilter: 'blur(16px)', boxShadow: '0 12px 32px rgba(0, 0, 0, 0.48)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', fontWeight: 900, letterSpacing: '0.06em', color: '#f7dba0', textTransform: 'uppercase' }}>
            <Flame size={13} color="#e5b869" /> Truth &amp; Dare
          </span>
          <span style={{ fontSize: '0.7rem', color: 'rgba(248,246,242,0.78)', fontWeight: 700 }} data-testid="voice-game-round-badge">
            Round {game.roundNumber} · {game.players.length} Seated
          </span>
          <span style={{ fontSize: '0.66rem', padding: '2px 7px', borderRadius: 999, background: 'rgba(229,184,105,0.16)', color: '#f7dba0', fontWeight: 700 }}>
            {game.spinMode === 'LEADER_ONLY' ? 'Leader Spins' : 'One-by-One'}
          </span>
        </div>

        {(isLeader || isSeatedPlayer) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            {isLeader && (
              <>
                <button type="button" disabled={busy} onClick={() => void runAction({ action: 'UPDATE_SETTINGS', spinMode: nextSpinMode })} data-testid="voice-game-toggle-mode" className={sol.ghostBtn} style={{ height: 25, padding: '0 9px', fontSize: '0.68rem' }}>
                  <RefreshCw size={10} /> {nextSpinMode === 'LEADER_ONLY' ? 'Switch: Leader Spins' : 'Switch: One-by-One'}
                </button>
                {canReinviteNow && (
                  <button type="button" disabled={busy} onClick={() => void runAction({ action: 'SEND_INVITE' }, 'Invite sent to spectators in the hall!')} data-testid="voice-game-reinvite-btn" className={sol.goldBtn} style={{ height: 25, padding: '0 10px', fontSize: '0.68rem' }}>
                    <UserPlus size={10} /> Invite Room ({spectatorCount})
                  </button>
                )}
                <button type="button" disabled={busy} onClick={() => void runAction({ action: 'END' }, 'Truth & Dare ended.')} data-testid="voice-game-end-btn" className={sol.ghostBtn} style={{ height: 25, padding: '0 9px', fontSize: '0.68rem', borderColor: 'rgba(248,113,113,0.45)', color: '#fecaca' }}>
                  <XCircle size={10} /> End Game
                </button>
              </>
            )}
            {isSeatedPlayer && (
              <button type="button" disabled={busy} onClick={() => void runAction({ action: 'LEAVE_GAME' }, 'You left the circle and are now watching.')} data-testid="voice-game-leave-btn" className={sol.ghostBtn} style={{ height: 25, padding: '0 9px', fontSize: '0.68rem', borderColor: 'rgba(251,191,36,0.4)', color: '#fde68a' }}>
                <LogOut size={10} /> Leave Game
              </button>
            )}
          </div>
        )}
      </div>

      {/* Invitation Card for Invited Users */}
      {isInvited && (
        <div
          data-testid="voice-game-invite-card"
          style={{
            position: 'absolute', top: 82, left: '50%', transform: 'translateX(-50%)', zIndex: 32,
            width: 'min(420px, calc(100vw - 40px))', padding: '16px 18px', borderRadius: 18,
            background: 'rgba(13, 16, 25, 0.94)', border: '1.5px solid rgba(229, 184, 105, 0.65)',
            backdropFilter: 'blur(18px)', boxShadow: '0 22px 60px rgba(0, 0, 0, 0.65)', display: 'grid', gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f7dba0', fontWeight: 800, fontSize: '0.92rem' }}>
            <Sparkles size={16} color="#e5b869" />
            <span>{room.owner.displayName} invited you to Truth &amp; Dare!</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(248,246,242,0.78)', lineHeight: 1.45 }}>
            Accept to take a chair around the center circle table. You stay seated during the game (you can leave the game anytime to watch).
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" disabled={busy} onClick={() => void runAction({ action: 'RESPOND_INVITE', accept: false })} data-testid="voice-game-invite-decline" className={sol.ghostBtn} style={{ height: 34, padding: '0 14px', fontSize: '0.78rem' }}>
              Decline &amp; Watch
            </button>
            <button type="button" disabled={busy} onClick={() => void runAction({ action: 'RESPOND_INVITE', accept: true }, 'You joined the Truth & Dare circle!')} data-testid="voice-game-invite-accept" className={sol.goldBtn} style={{ height: 34, padding: '0 16px', fontSize: '0.78rem' }}>
              Accept &amp; Sit
            </button>
          </div>
        </div>
      )}

      {/* Spectator Status Pill (when watching outside the circle) */}
      {!isSeatedPlayer && !isInvited && (
        <div
          data-testid="voice-game-spectator-badge"
          style={{
            position: 'absolute', top: 76, left: '50%', transform: 'translateX(-50%)', zIndex: 23,
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 14px', borderRadius: 999,
            background: 'rgba(16, 19, 28, 0.82)', border: '1px solid rgba(148, 163, 184, 0.36)',
            color: 'rgba(248,246,242,0.88)', fontSize: '0.75rem', fontWeight: 700, backdropFilter: 'blur(12px)',
          }}
        >
          <Eye size={13} color="#93c5fd" />
          <span>Watching Truth &amp; Dare · Stand around the hall &amp; wait for Leader invite after a spin</span>
        </div>
      )}

      {/* Bottom-Center Turn / Spin / Choice / Prompt Dock */}
      <div
        style={{
          position: 'absolute', bottom: 82, left: '50%', transform: 'translateX(-50%)', zIndex: 25,
          display: 'grid', justifyItems: 'center', gap: 10, maxWidth: 'min(520px, calc(100vw - 380px))',
        }}
      >
        {game.phase === 'WAITING_PLAYERS' && (
          <div style={{ padding: '10px 18px', borderRadius: 14, background: 'rgba(14,17,26,0.86)', border: '1px solid rgba(229,184,105,0.35)', fontSize: '0.8rem', fontWeight: 700, color: '#f7dba0', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={15} /> Waiting for at least 2 players to accept ({game.players.length} seated)…
          </div>
        )}

        {game.phase === 'READY_TO_SPIN' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderRadius: 16, background: 'rgba(14,17,26,0.88)', border: '1px solid rgba(229,184,105,0.45)', backdropFilter: 'blur(14px)' }}>
            {canSpin ? (
              <>
                <span style={{ fontSize: '0.8rem', color: '#f8f6f2', fontWeight: 700 }}>
                  {game.spinMode === 'LEADER_ONLY' ? 'Leader Spin Control' : 'Your Turn to Spin!'}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction({ action: 'SPIN' })}
                  data-testid="voice-game-spin-btn"
                  className={sol.goldBtn}
                  style={{ height: 36, padding: '0 20px', fontSize: '0.84rem' }}
                >
                  <Sparkles size={15} /> Spin the Bottle
                </button>
              </>
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'rgba(248,246,242,0.86)', fontWeight: 700 }}>
                <Crown size={13} color="#e5b869" style={{ display: 'inline', marginRight: 6 }} />
                Waiting for <strong>{game.spinMode === 'LEADER_ONLY' ? room.owner.displayName : spinner?.displayName ?? 'next player'}</strong> to spin…
              </span>
            )}
          </div>
        )}

        {isSpinning && (
          <div data-testid="voice-game-spinning-pill" style={{ padding: '10px 20px', borderRadius: 999, background: 'rgba(16, 20, 30, 0.9)', border: '1.5px solid #e5b869', color: '#f7dba0', fontWeight: 800, fontSize: '0.86rem', boxShadow: '0 0 28px rgba(229,184,105,0.3)' }}>
            Spinning the bottle…
          </div>
        )}

        {!isSpinning && game.phase === 'CHOOSING' && selected && (
          <div
            data-testid="voice-game-choice-card"
            style={{
              padding: '14px 20px', borderRadius: 18, background: 'rgba(13, 16, 25, 0.92)',
              border: '1.5px solid rgba(229, 184, 105, 0.65)', backdropFilter: 'blur(16px)',
              display: 'grid', justifyItems: 'center', gap: 10, boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#f7dba0' }}>
              {selected.profileId === myProfileId ? 'The bottle landed on YOU! Pick your fate:' : `The bottle pointed to ${selected.displayName}!`}
            </div>
            {selected.profileId === myProfileId ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction({ action: 'CHOOSE', choice: 'TRUTH' })}
                  data-testid="voice-game-choose-truth"
                  style={{ height: 38, padding: '0 22px', borderRadius: 999, border: '1.5px solid #60a5fa', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', fontWeight: 900, fontSize: '0.84rem', cursor: 'pointer' }}
                >
                  TRUTH
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction({ action: 'CHOOSE', choice: 'DARE' })}
                  data-testid="voice-game-choose-dare"
                  style={{ height: 38, padding: '0 22px', borderRadius: 999, border: '1.5px solid #fb7185', background: 'linear-gradient(135deg, #e11d48, #be123c)', color: '#fff', fontWeight: 900, fontSize: '0.84rem', cursor: 'pointer' }}
                >
                  DARE
                </button>
              </div>
            ) : (
              <div style={{ fontSize: '0.76rem', color: 'rgba(248,246,242,0.74)' }}>
                Waiting for {selected.displayName} to pick Truth or Dare…
              </div>
            )}
          </div>
        )}

        {!isSpinning && game.phase === 'PERFORMING' && selected && game.selectedChoice && (
          <div
            data-testid="voice-game-performing-card"
            style={{
              width: 'min(480px, calc(100vw - 380px))', padding: '14px 16px', borderRadius: 18,
              background: 'rgba(13, 16, 25, 0.92)', border: `1.5px solid ${game.selectedChoice === 'TRUTH' ? 'rgba(96,165,250,0.65)' : 'rgba(251,113,133,0.65)'}`,
              backdropFilter: 'blur(16px)', display: 'grid', gap: 10, boxShadow: '0 20px 54px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ padding: '3px 10px', borderRadius: 999, fontWeight: 900, fontSize: '0.72rem', background: game.selectedChoice === 'TRUTH' ? '#2563eb' : '#e11d48', color: '#fff' }}>
                  {game.selectedChoice}
                </span>
                <strong style={{ fontSize: '0.86rem', color: '#f8f6f2' }}>{selected.displayName}</strong>
              </div>
              {(isLeader || selected.profileId === myProfileId) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction({ action: 'COMPLETE_ROUND' })}
                  data-testid="voice-game-complete-btn"
                  className={sol.goldBtn}
                  style={{ height: 30, padding: '0 14px', fontSize: '0.74rem' }}
                >
                  Complete Round &amp; Next Spin
                </button>
              )}
            </div>

            {game.prompts.length > 0 ? (
              <div style={{ display: 'grid', gap: 5, maxHeight: 112, overflowY: 'auto' }} data-testid="voice-game-prompt-list">
                {game.prompts.map((pr) => {
                  const active = pr.id === game.activePromptId;
                  return (
                    <div
                      key={pr.id}
                      onClick={() => { if (isLeader || selected.profileId === myProfileId) void runAction({ action: 'SELECT_PROMPT', promptId: pr.id }); }}
                      style={{
                        padding: '7px 10px', borderRadius: 10, fontSize: '0.78rem', lineHeight: 1.35,
                        background: active ? 'rgba(229,184,105,0.18)' : 'rgba(255,255,255,0.05)',
                        border: active ? '1px solid rgba(229,184,105,0.55)' : '1px solid transparent',
                        cursor: isLeader || selected.profileId === myProfileId ? 'pointer' : 'default',
                      }}
                    >
                      <strong style={{ color: '#f7dba0', marginRight: 6 }}>{pr.authorName}:</strong>
                      <span style={{ color: '#f8f6f2' }}>{pr.text}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ fontSize: '0.76rem', color: 'rgba(248,246,242,0.7)' }}>
                Other players can give {selected.displayName} a {game.selectedChoice.toLowerCase()} below or live on mic!
              </div>
            )}

            {selected.profileId !== myProfileId && (
              <form onSubmit={handleSubmitPrompt} style={{ display: 'flex', gap: 6 }}>
                <input
                  className={sol.searchInput}
                  style={{ flex: 1, height: 34 }}
                  value={promptText}
                  maxLength={220}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder={`Give ${selected.displayName} a ${game.selectedChoice.toLowerCase()}…`}
                  data-testid="voice-game-prompt-input"
                />
                <button type="button" className={sol.ghostBtn} style={{ height: 34, padding: '0 10px', fontSize: '0.72rem' }} onClick={() => fillQuickIdea(game.selectedChoice!)}>
                  Idea
                </button>
                <button type="submit" disabled={busy || !promptText.trim()} className={sol.goldBtn} style={{ height: 34, padding: '0 12px' }} data-testid="voice-game-prompt-send">
                  <Send size={13} />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </>
  );
}
