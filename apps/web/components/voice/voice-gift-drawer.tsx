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
import { VoiceGiftArtwork } from './engine/voice-gift-art';
import sol from './voice-solaris.module.css';

const TIERS: Array<{ id: VoiceGiftTier; label: string }> = [
  { id: 'STARTER', label: 'Starter' },
  { id: 'SWEET', label: 'Sweet' },
  { id: 'LUXURY', label: 'Luxury' },
  { id: 'MYTHIC', label: 'Mythic' },
];

/**
 * Redesigned Solaris Penthouse 3D Gift Drawer.
 * Zero emojis — every gift shows bespoke 3D-styled artwork matching its sculpted 3D flight model.
 * Supports gifting ANY active player in the 3D hall (seated or walking) or all seated players.
 */
export function VoiceGiftDrawer({
  open,
  room,
  myProfileId,
  coinBalance,
  preselectedProfileId,
  onGiftSent,
  onOpenMissions,
  onClose,
}: {
  open: boolean;
  room: VoiceRoomDetailDto;
  myProfileId: string;
  coinBalance: number;
  preselectedProfileId?: string | null;
  soundMuted?: boolean;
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

  const hallOthers = useMemo(
    () => room.members.map((m) => m.profile).filter((p) => p.profileId !== myProfileId),
    [room.members, myProfileId],
  );
  const seatedOthersCount = useMemo(
    () => room.seats.filter((st) => st.occupant && st.occupant.profileId !== myProfileId).length,
    [room.seats, myProfileId],
  );

  useEffect(() => {
    if (!open) return;
    if (preselectedProfileId && hallOthers.some((p) => p.profileId === preselectedProfileId)) {
      setTargetMode('SINGLE');
      setRecipientId(preselectedProfileId);
    } else if (!recipientId || !hallOthers.some((p) => p.profileId === recipientId)) {
      setRecipientId(hallOthers[0]?.profileId ?? '');
    }
  }, [open, preselectedProfileId, hallOthers, recipientId]);

  if (!open) return null;

  const selectedGift = VOICE_GIFT_CATALOG.find((g) => g.id === giftId) ?? VOICE_GIFT_CATALOG[0]!;
  const tierGifts = VOICE_GIFT_CATALOG.filter((g) => g.tier === tier);
  const recipientCount = targetMode === 'ALL_SEATED' ? seatedOthersCount : recipientId ? 1 : 0;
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
      onGiftSent(res.receipt, res.room);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not send 3D gift.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={sol.modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={sol.modalSheet} style={{ width: 'min(660px, 100%)' }} role="dialog" aria-modal="true" aria-label="Send 3D Gift" data-testid="voice-gift-drawer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Gift size={18} color="#e5b869" />
            <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Send 3D Gift</h2>
            <span
              data-testid="voice-gift-balance"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 11px',
                borderRadius: 999,
                background: 'rgba(229,184,105,0.14)',
                border: '1px solid rgba(229,184,105,0.34)',
                color: '#f7dba0',
                fontSize: '0.75rem',
                fontWeight: 800,
              }}
            >
              <Coins size={13} /> {coinBalance.toLocaleString()} Free Coins
            </span>
          </div>
          <button type="button" className={sol.ghostBtn} onClick={onClose} aria-label="Close gifts"><X size={15} /></button>
        </div>

        {/* Recipient Chips */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`${sol.tagChip} ${targetMode === 'ALL_SEATED' ? sol.tagChipActive : ''}`}
            disabled={seatedOthersCount === 0}
            onClick={() => setTargetMode('ALL_SEATED')}
            data-testid="voice-gift-target-all"
          >
            <Users size={12} style={{ display: 'inline', marginRight: 5 }} /> All Seated ({seatedOthersCount})
          </button>
          {hallOthers.map((occ) => (
            <button
              key={occ.profileId}
              type="button"
              className={`${sol.tagChip} ${targetMode === 'SINGLE' && recipientId === occ.profileId ? sol.tagChipActive : ''}`}
              onClick={() => { setTargetMode('SINGLE'); setRecipientId(occ.profileId); }}
              data-testid={`voice-gift-target-${occ.voiceHandle}`}
            >
              {occ.displayName} · Lv.{occ.level}
            </button>
          ))}
          {hallOthers.length === 0 && (
            <span style={{ fontSize: '0.78rem', color: 'rgba(245,239,230,0.6)' }}>
              Wait for another player to enter the hall to launch 3D gifts.
            </span>
          )}
        </div>

        {/* Tier Tabs */}
        <div className={sol.tabRail}>
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`${sol.tabPill} ${tier === t.id ? sol.tabPillActive : ''}`}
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

        {/* Sculpted 3D Gift Artwork Grid (ZERO emojis!) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
          {tierGifts.map((g) => {
            const active = giftId === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGiftId(g.id)}
                data-testid={`voice-gift-item-${g.id}`}
                style={{
                  padding: '12px 8px',
                  borderRadius: 16,
                  border: active ? '1.5px solid #e5b869' : '1px solid rgba(245,239,230,0.14)',
                  background: active
                    ? 'linear-gradient(180deg, rgba(229,184,105,0.2), rgba(16,18,28,0.92))'
                    : 'rgba(18,21,33,0.72)',
                  color: '#f5efe6',
                  display: 'grid',
                  justifyItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <VoiceGiftArtwork giftId={g.id} size={48} />
                <span style={{ fontWeight: 800, fontSize: '0.78rem' }}>{g.name}</span>
                <span style={{ fontSize: '0.72rem', color: '#f7dba0', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <Coins size={11} /> {g.cost}
                </span>
                <span style={{ fontSize: '0.67rem', color: 'rgba(245,239,230,0.68)' }}>
                  +{g.popularity.toLocaleString()} Pop
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: '0.78rem', color: 'rgba(245,239,230,0.75)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            {selectedGift.tagline}
            {selectedGift.tier === 'MYTHIC' ? ' · Triggers whole-hall 3D spectacle!' : selectedGift.tier === 'LUXURY' ? ' · Illuminates the hall!' : ''}
          </span>
          <span style={{ color: '#e5b869', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Flame size={13} /> +{totalPop.toLocaleString()} Popularity
          </span>
        </div>

        {insufficient && (
          <div
            data-testid="voice-out-of-coins"
            style={{
              padding: '10px 14px',
              borderRadius: 14,
              border: '1px solid rgba(229,184,105,0.35)',
              background: 'rgba(229,184,105,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              fontSize: '0.78rem',
            }}
          >
            <span>Need {totalCost.toLocaleString()} free coins (you have {coinBalance.toLocaleString()}).</span>
            <button type="button" className={sol.goldBtn} style={{ height: 32 }} onClick={() => { onClose(); onOpenMissions(); }} data-testid="voice-earn-coins-cta">
              <Sparkles size={13} /> Earn Free Coins
            </button>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 6 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {[1, 5, 10].map((q) => (
              <button
                key={q}
                type="button"
                className={`${sol.tagChip} ${quantity === q ? sol.tagChipActive : ''}`}
                onClick={() => setQuantity(q)}
                data-testid={`voice-gift-qty-${q}`}
              >
                ×{q}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={sol.goldBtn}
            style={{ height: 42, padding: '0 22px' }}
            disabled={busy || recipientCount === 0 || insufficient}
            onClick={() => void send()}
            data-testid="voice-gift-send-btn"
          >
            <Gift size={15} /> {busy ? 'Launching 3D Gift…' : `Send 3D Gift · ${totalCost.toLocaleString()} Coins`}
          </button>
        </div>
      </div>
    </div>
  );
}
