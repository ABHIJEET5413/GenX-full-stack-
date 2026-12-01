'use client';

import { useEffect, useMemo, useState } from 'react';
import { Coins, Flame, Gift, Sparkles, Users, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import {
  voiceApi,
  type VoiceGiftReceiptDto,
  type VoiceRoomDetailDto,
} from '../../lib/voice-api';
import { VOICE_GIFT_CATALOG, type VoiceGiftTier } from '../../lib/voice-catalog';
import { playVoiceChime } from './voice-ambient-audio';
import s from './voice-room-stage.module.css';

const TIERS: Array<{ id: VoiceGiftTier; label: string }> = [
  { id: 'STARTER', label: 'Starter' },
  { id: 'SWEET', label: 'Sweet' },
  { id: 'LUXURY', label: 'Luxury' },
  { id: 'MYTHIC', label: 'Mythic' },
];

export function VoiceGiftDrawer({
  open,
  room,
  myProfileId,
  coinBalance,
  preselectedProfileId,
  soundMuted,
  onGiftSent,
  onOpenMissions,
  onClose,
}: {
  open: boolean;
  room: VoiceRoomDetailDto;
  myProfileId: string;
  coinBalance: number;
  preselectedProfileId?: string | null;
  soundMuted: boolean;
  onGiftSent: (receipt: VoiceGiftReceiptDto, updatedRoom: VoiceRoomDetailDto) => void;
  onOpenMissions: () => void;
  onClose: () => void;
}) {
  const { addToast } = useToast();
  const [tier, setTier] = useState<VoiceGiftTier>('STARTER');
  const [giftId, setGiftId] = useState<string>(VOICE_GIFT_CATALOG[0]!.id);
  const [quantity, setQuantity] = useState<number>(1);
  const [targetMode, setTargetMode] = useState<'SINGLE' | 'ALL_SEATED'>('SINGLE');
  const [recipientId, setRecipientId] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const seatedOthers = useMemo(
    () =>
      room.seats
        .filter((st) => st.occupant && st.occupant.profileId !== myProfileId)
        .map((st) => st.occupant!),
    [room.seats, myProfileId],
  );

  useEffect(() => {
    if (!open) return;
    if (preselectedProfileId && seatedOthers.some((p) => p.profileId === preselectedProfileId)) {
      setTargetMode('SINGLE');
      setRecipientId(preselectedProfileId);
    } else if (!recipientId || !seatedOthers.some((p) => p.profileId === recipientId)) {
      setRecipientId(seatedOthers[0]?.profileId ?? '');
    }
  }, [open, preselectedProfileId, seatedOthers, recipientId]);

  if (!open) return null;

  const selectedGift = VOICE_GIFT_CATALOG.find((g) => g.id === giftId) ?? VOICE_GIFT_CATALOG[0]!;
  const tierGifts = VOICE_GIFT_CATALOG.filter((g) => g.tier === tier);
  const recipientCount = targetMode === 'ALL_SEATED' ? seatedOthers.length : recipientId ? 1 : 0;
  const totalCost = selectedGift.cost * quantity * Math.max(1, recipientCount);
  const totalPop = selectedGift.popularity * quantity * Math.max(1, recipientCount);
  const insufficient = coinBalance < totalCost;

  const send = async () => {
    if (busy || recipientCount === 0 || insufficient) return;
    setBusy(true);
    try {
      const res = await voiceApi.sendGift(room.id, {
        giftId: selectedGift.id,
        quantity,
        targetMode,
        ...(targetMode === 'SINGLE' ? { recipientProfileId: recipientId } : {}),
      });
      playVoiceChime(selectedGift.tier === 'LUXURY' || selectedGift.tier === 'MYTHIC' ? 'luxury' : 'gift', soundMuted);
      onGiftSent(res.receipt, res.room);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not send gift.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={s.drawerBackdrop} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={s.drawerSheet} role="dialog" aria-modal="true" aria-label="Send a Gift" data-testid="voice-gift-drawer">
        <div className={s.drawerHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Gift size={18} color="#fbbf24" />
            <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 900, color: '#f8fafc' }}>Send a Gift</h2>
            <span className={s.coinPillSmall} data-testid="voice-gift-balance">
              <Coins size={13} color="#fbbf24" /> {coinBalance.toLocaleString()} Free Coins
            </span>
          </div>
          <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close gifts">
            <X size={16} />
          </button>
        </div>

        {/* Recipient Row */}
        <div className={s.recipientRow}>
          <button
            type="button"
            className={`${s.recipientChip} ${targetMode === 'ALL_SEATED' ? s.recipientChipActive : ''}`}
            disabled={seatedOthers.length === 0}
            onClick={() => setTargetMode('ALL_SEATED')}
            data-testid="voice-gift-target-all"
          >
            <Users size={13} /> All on Seats ({seatedOthers.length})
          </button>
          {seatedOthers.map((occ) => (
            <button
              key={occ.profileId}
              type="button"
              className={`${s.recipientChip} ${targetMode === 'SINGLE' && recipientId === occ.profileId ? s.recipientChipActive : ''}`}
              onClick={() => { setTargetMode('SINGLE'); setRecipientId(occ.profileId); }}
              data-testid={`voice-gift-target-${occ.voiceHandle}`}
            >
              <span>{occ.levelEmoji}</span> {occ.displayName}
            </button>
          ))}
          {seatedOthers.length === 0 && (
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Wait for someone else to take a seat to send gifts.
            </span>
          )}
        </div>

        {/* Tier Tabs */}
        <div className={s.tierRow}>
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`${s.tierBtn} ${tier === t.id ? s.tierBtnActive : ''}`}
              onClick={() => {
                setTier(t.id);
                const first = VOICE_GIFT_CATALOG.find((g) => g.tier === t.id);
                if (first) setGiftId(first.id);
              }}
              data-testid={`voice-gift-tier-${t.id.toLowerCase()}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Gift Grid */}
        <div className={s.giftGrid}>
          {tierGifts.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`${s.giftCard} ${giftId === g.id ? s.giftCardActive : ''}`}
              onClick={() => setGiftId(g.id)}
              data-testid={`voice-gift-item-${g.id}`}
            >
              <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>{g.emoji}</span>
              <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#f8fafc' }}>{g.name}</span>
              <span style={{ fontSize: '0.7rem', color: '#fde68a', fontWeight: 800 }}>🪙 {g.cost}</span>
              <span style={{ fontSize: '0.66rem', color: '#5eead4' }}>+{g.popularity.toLocaleString()} Pop</span>
            </button>
          ))}
        </div>

        <div style={{ fontSize: '0.76rem', color: '#cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span>{selectedGift.tagline}</span>
          <span style={{ color: '#5eead4', fontWeight: 700 }}>
            <Flame size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> +{totalPop.toLocaleString()} Popularity
          </span>
        </div>

        {/* Out-of-coins graceful Earn Free Coins CTA */}
        {insufficient && (
          <div className={s.outOfCoinsBar} data-testid="voice-out-of-coins">
            <span>
              You need <strong>{totalCost.toLocaleString()}</strong> free coins (have {coinBalance.toLocaleString()}). Coins are 100% free — earn more via daily streak & missions!
            </span>
            <button
              type="button"
              className={s.earnCoinsBtn}
              onClick={() => { onClose(); onOpenMissions(); }}
              data-testid="voice-earn-coins-cta"
            >
              <Sparkles size={13} /> Earn Free Coins
            </button>
          </div>
        )}

        {/* Quantity + Send Footer */}
        <div className={s.drawerFooter}>
          <div style={{ display: 'flex', gap: 6 }}>
            {[1, 5, 10].map((q) => (
              <button
                key={q}
                type="button"
                className={`${s.qtyBtn} ${quantity === q ? s.qtyBtnActive : ''}`}
                onClick={() => setQuantity(q)}
                data-testid={`voice-gift-qty-${q}`}
              >
                ×{q}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={s.sendGiftBtn}
            disabled={busy || recipientCount === 0 || insufficient}
            onClick={() => void send()}
            data-testid="voice-gift-send-btn"
          >
            <Gift size={15} /> {busy ? 'Sending...' : `Send · ${totalCost.toLocaleString()} Coins`}
          </button>
        </div>
      </div>
    </div>
  );
}
