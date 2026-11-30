'use client';

import { useState } from 'react';
import { Flame, Heart, Lock, ShieldAlert, Shuffle, Sparkles, UserPlus } from 'lucide-react';
import { Button, Modal } from '@genx/ui-kit';
import type { PlayGameKey, PlayRoomDto } from '../../lib/play-api';
import { useAuth } from '../app-providers';
import s from './play-world.module.css';

const ROMANTIC_PROMPTS = [
  'What is one tiny habit of mine that secretly makes you smile?',
  'Plan our dream midnight getaway in 3 words — no budget limits.',
  'Truth: When did you first realize you had real feelings for me?',
  'Dare: Send a 10-second voice note describing your favorite memory of us.',
  'Would you rather slow-dance in the rain or stargaze on a rooftop till sunrise?',
  'Describe our vibe together as a movie title and its soundtrack song.',
];

const AFTER_DARK_PROMPTS = [
  'After-Dark Truth: What is one bold compliment you have been holding back?',
  'Spicy Would You Rather: Candlelit blindfolded tasting or a locked-room truth round?',
  'After-Dark Dare: Whisper your next date-night wish in 5 words or less.',
  'Truth: What instant mood-setter works on you every single time?',
  'Dare: Rate our chemistry on a scale of 1 to 10 and prove why.',
  'After-Dark Pick: Slow burn tension all evening or spontaneous midnight energy?',
];

export function CoupleRealmPanel({
  subMode,
  onSelectSubMode,
  activeRoom,
  onOpenInvite,
}: {
  subMode: 'COUPLE_NORMAL' | 'COUPLE_NSFW';
  onSelectSubMode: (mode: 'COUPLE_NORMAL' | 'COUPLE_NSFW') => void;
  activeRoom: PlayRoomDto | null;
  onOpenInvite: (realm: 'COUPLE_NORMAL' | 'COUPLE_NSFW', gameKey: PlayGameKey) => void;
}) {
  const { user } = useAuth();
  const [nsfwUnlocked, setNsfwUnlocked] = useState(false);
  const [ageModalOpen, setAgeModalOpen] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);

  const isTeen = Boolean(user?.isTeen);
  const deck = subMode === 'COUPLE_NSFW' ? AFTER_DARK_PROMPTS : ROMANTIC_PROMPTS;
  const activePrompt = deck[cardIdx % deck.length] ?? deck[0]!;
  const activeGameKey: PlayGameKey = subMode === 'COUPLE_NSFW' ? 'COUPLE_AFTER_DARK' : 'COUPLE_SPARK';

  const handleRequestNsfw = () => {
    if (isTeen) {
      setAgeModalOpen(true);
      return;
    }
    if (nsfwUnlocked) {
      onSelectSubMode('COUPLE_NSFW');
      setCardIdx(0);
    } else {
      setAgeModalOpen(true);
    }
  };

  return (
    <section className={s.coupleWrap} aria-label="Couple Games world">
      <div className={s.coupleSubTabs} role="tablist" aria-label="Couple mode selector">
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'COUPLE_NORMAL'}
          className={`${s.subModeBtn} ${subMode === 'COUPLE_NORMAL' ? s.subModeRomanticActive : ''}`}
          onClick={() => {
            onSelectSubMode('COUPLE_NORMAL');
            setCardIdx(0);
          }}
        >
          <Heart size={15} aria-hidden="true" />
          <span>Normal · Romantic Mode</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'COUPLE_NSFW'}
          className={`${s.subModeBtn} ${subMode === 'COUPLE_NSFW' ? s.subModeNsfwActive : ''}`}
          onClick={handleRequestNsfw}
        >
          <Flame size={15} aria-hidden="true" />
          <span>NSFW · 18+ After-Dark</span>
          {!nsfwUnlocked && <Lock size={12} aria-hidden="true" />}
        </button>
      </div>

      <div className={`${s.coupleStageCard} ${subMode === 'COUPLE_NSFW' ? s.coupleStageNsfw : s.coupleStageRomantic}`}>
        <div className={s.coupleStageTop}>
          <span className={s.coupleMoodPill}>
            {subMode === 'COUPLE_NSFW' ? (
              <><Flame size={13} aria-hidden="true" /> AFTER-DARK LOUNGE AUDIO</>
            ) : (
              <><Sparkles size={13} aria-hidden="true" /> ROMANTIC AMBIENCE ACTIVE</>
            )}
          </span>
          {activeRoom && (
            <span className={s.roomCodePill}>Room: {activeRoom.code}</span>
          )}
        </div>

        <h2 className={s.coupleTitle}>
          {subMode === 'COUPLE_NSFW' ? 'After-Dark Truth or Dare' : 'Romantic Spark Cards'}
        </h2>
        <p className={s.coupleDesc}>
          {subMode === 'COUPLE_NSFW'
            ? 'Bold 18+ date-night prompts, spicy would-you-rather rounds, and private two-player rooms.'
            : 'Soft love music, warm starlight vibes, and sweet prompts made for two.'}
        </p>

        <div className={s.promptDeckCard}>
          <span className={s.promptIndex}>Card {(cardIdx % deck.length) + 1} / {deck.length}</span>
          <p className={s.promptText}>{activePrompt}</p>
          <div className={s.coupleActions}>
            <Button type="button" onClick={() => setCardIdx((i) => i + 1)}>
              <Shuffle size={15} aria-hidden="true" /> Next Card
            </Button>
            <Button type="button" variant="secondary" onClick={() => onOpenInvite(subMode, activeGameKey)}>
              <UserPlus size={15} aria-hidden="true" /> Invite Partner / Follower
            </Button>
          </div>
        </div>
      </div>

      <Modal open={ageModalOpen} onClose={() => setAgeModalOpen(false)} title="18+ After-Dark Verification" size="sm">
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#ff6b9d' }}>
            <ShieldAlert size={22} aria-hidden="true" />
            <strong>{isTeen ? 'Unavailable for accounts under 18' : 'Adults only (18+)'}</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.5 }}>
            {isTeen
              ? 'Your GenX account is marked under 18, so the After-Dark NSFW couple section stays locked.'
              : 'Entering NSFW switches the room to After-Dark mode with sultry lounge music and playful 18+ couple prompts. Confirm you are 18+ and want to continue.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button type="button" variant="ghost" size="sm" onClick={() => setAgeModalOpen(false)}>
              Stay in Romantic
            </Button>
            {!isTeen && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setNsfwUnlocked(true);
                  setAgeModalOpen(false);
                  onSelectSubMode('COUPLE_NSFW');
                  setCardIdx(0);
                }}
              >
                I am 18+ · Enter NSFW
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </section>
  );
}
