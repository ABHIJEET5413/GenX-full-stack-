'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Coins, Gift, History, Sparkles, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import {
  voiceApi,
  type VoiceGiftHistoryItemDto,
  type VoiceLedgerEntryDto,
  type VoiceMissionStatusDto,
} from '../../lib/voice-api';
import { VoiceGiftArtwork } from './engine/voice-gift-art';
import { playVoiceChime } from './voice-ambient-audio';
import sol from './voice-solaris.module.css';

export function VoiceMissionsModal({
  open,
  initialTab = 'MISSIONS',
  soundMuted,
  onBalanceChange,
  onClose,
}: {
  open: boolean;
  initialTab?: 'MISSIONS' | 'GIFTS' | 'LEDGER';
  soundMuted: boolean;
  onBalanceChange: (newBalance: number) => void;
  onClose: () => void;
}) {
  const { addToast } = useToast();
  const [tab, setTab] = useState<'MISSIONS' | 'GIFTS' | 'LEDGER'>(initialTab);
  const [data, setData] = useState<{
    coinBalance: number;
    dailyStreak: number;
    canClaimDaily: boolean;
    nextDailyRewardCoins: number;
    roomTimeCoinsToday: number;
    roomTimeDailyCap: number;
    missions: VoiceMissionStatusDto[];
  } | null>(null);
  const [giftDir, setGiftDir] = useState<'ALL' | 'SENT' | 'RECEIVED'>('ALL');
  const [gifts, setGifts] = useState<VoiceGiftHistoryItemDto[]>([]);
  const [ledger, setLedger] = useState<VoiceLedgerEntryDto[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const onBalanceRef = useRef(onBalanceChange);
  onBalanceRef.current = onBalanceChange;

  const loadAll = useCallback(async () => {
    try {
      const m = await voiceApi.getMissions();
      setData(m);
      onBalanceRef.current(m.coinBalance);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { if (open) setTab(initialTab); }, [open, initialTab]);
  useEffect(() => { if (open) void loadAll(); }, [open, loadAll]);
  useEffect(() => {
    if (!open) return;
    if (tab === 'GIFTS') void voiceApi.listGiftHistory(giftDir).then((r) => setGifts(r.items)).catch(() => undefined);
    else if (tab === 'LEDGER') void voiceApi.listLedger().then((r) => setLedger(r.items)).catch(() => undefined);
  }, [open, tab, giftDir]);

  if (!open) return null;

  const claim = async (kind: 'DAILY_CHECKIN' | 'MISSION', missionId?: string) => {
    const key = missionId ?? kind;
    setBusyKey(key);
    try {
      const res = await voiceApi.claimReward(kind, missionId);
      if (res.coinsAwarded > 0) {
        playVoiceChime('coin', soundMuted);
        addToast('success', `+${res.coinsAwarded} coins — ${res.label}!`);
      } else addToast('info', res.label);
      onBalanceChange(res.coinBalance);
      await loadAll();
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not claim reward.');
    } finally { setBusyKey(null); }
  };

  return (
    <div className={sol.modalOverlay} onClick={onClose} data-testid="voice-missions-modal">
      <div className={sol.modalSheet} style={{ width: 'min(620px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Coins size={18} color="#e5b869" /> Free Coins, Missions & History
          </h2>
          <button type="button" className={sol.ghostBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <div className={sol.tabRail}>
          <button type="button" className={`${sol.tabPill} ${tab === 'MISSIONS' ? sol.tabPillActive : ''}`} onClick={() => setTab('MISSIONS')}>
            <Sparkles size={13} /> Missions & Daily
          </button>
          <button type="button" className={`${sol.tabPill} ${tab === 'GIFTS' ? sol.tabPillActive : ''}`} onClick={() => setTab('GIFTS')} data-testid="voice-tab-gift-history">
            <Gift size={13} /> 3D Gift History
          </button>
          <button type="button" className={`${sol.tabPill} ${tab === 'LEDGER' ? sol.tabPillActive : ''}`} onClick={() => setTab('LEDGER')} data-testid="voice-tab-ledger">
            <History size={13} /> Coin Ledger
          </button>
        </div>

        {tab === 'MISSIONS' && data && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 16, background: 'linear-gradient(135deg, rgba(229,184,105,0.18), rgba(58,37,24,0.45))', border: '1px solid rgba(229,184,105,0.42)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#f7dba0' }}>
                  Daily Streak: Day {data.dailyStreak || 0} · Balance: {data.coinBalance.toLocaleString()} coins
                </div>
                <div style={{ fontSize: '0.76rem', color: 'rgba(245,239,230,0.74)' }}>
                  Active lounge-time coins today: {data.roomTimeCoinsToday}/{data.roomTimeDailyCap} · 100% free economy
                </div>
              </div>
              <button
                type="button"
                className={sol.goldBtn}
                disabled={!data.canClaimDaily || busyKey === 'DAILY_CHECKIN'}
                onClick={() => void claim('DAILY_CHECKIN')}
                data-testid="voice-daily-claim-btn"
              >
                <Coins size={14} /> {data.canClaimDaily ? `Claim +${data.nextDailyRewardCoins}` : 'Claimed Today'}
              </button>
            </div>

            {(['DAILY', 'WEEKLY', 'ONE_TIME'] as const).map((period) => (
              <div key={period} style={{ display: 'grid', gap: 7 }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em', color: '#e5b869', textTransform: 'uppercase' }}>
                  {period === 'DAILY' ? 'Daily Tasks' : period === 'WEEKLY' ? 'Weekly Quests' : 'First-Time Milestones'}
                </span>
                {data.missions.filter((m) => m.period === period).map((m) => (
                  <div
                    key={m.id}
                    style={{ padding: '10px 13px', borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(229,184,105,0.14)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                    data-testid={`voice-mission-${m.id}`}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>{m.title} <span style={{ color: '#f7dba0' }}>+{m.rewardCoins}</span></div>
                      <div style={{ fontSize: '0.73rem', color: 'rgba(245,239,230,0.66)' }}>{m.description} ({m.progress}/{m.target})</div>
                      <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.1)', marginTop: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(100, Math.round((m.progress / m.target) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, #c69142, #f7dba0)' }} />
                      </div>
                    </div>
                    {m.claimed ? (
                      <span style={{ fontSize: '0.74rem', color: '#4ade80', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}><CheckCircle2 size={14} /> Claimed</span>
                    ) : (
                      <button
                        type="button"
                        className={m.claimable ? sol.goldBtn : sol.ghostBtn}
                        style={{ height: 32, padding: '0 12px' }}
                        disabled={!m.claimable || busyKey === m.id}
                        onClick={() => void claim('MISSION', m.id)}
                        data-testid={`voice-claim-mission-${m.id}`}
                      >
                        {m.claimable ? 'Claim' : `${m.progress}/${m.target}`}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {tab === 'GIFTS' && (
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['ALL', 'RECEIVED', 'SENT'] as const).map((d) => (
                <button key={d} type="button" className={`${sol.tagChip} ${giftDir === d ? sol.tagChipActive : ''}`} onClick={() => setGiftDir(d)}>
                  {d === 'ALL' ? 'All' : d === 'RECEIVED' ? 'Received' : 'Sent'}
                </button>
              ))}
            </div>
            {gifts.length === 0 ? (
              <div className={sol.emptyCard} style={{ padding: 24 }}>No 3D gift history yet. Send or receive a gift inside any Penthouse Hall!</div>
            ) : (
              gifts.map((g) => (
                <div key={g.id} style={{ padding: '10px 12px', borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(229,184,105,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <VoiceGiftArtwork giftId={g.giftId} size={34} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>
                        {g.quantity}× {g.giftName} {g.comboCount > 1 ? `(×${g.comboCount})` : ''}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'rgba(245,239,230,0.66)' }}>
                        {g.direction === 'SENT' ? 'To' : 'From'} {g.counterparty.displayName} (Lv.{g.counterparty.level}) · {g.roomTitle}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.76rem', fontWeight: 800, color: g.direction === 'RECEIVED' ? '#4ade80' : '#f7dba0' }}>
                    {g.direction === 'RECEIVED' ? `+${g.popularityGained} Pop` : `-${g.totalCoins} coins`}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'LEDGER' && (
          <div style={{ display: 'grid', gap: 8 }}>
            {ledger.length === 0 ? (
              <div className={sol.emptyCard} style={{ padding: 24 }}>No coin transactions yet.</div>
            ) : (
              ledger.map((e) => (
                <div key={e.id} style={{ padding: '9px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(229,184,105,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{e.reason.replace(/_/g, ' ')}</div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(245,239,230,0.56)' }}>{new Date(e.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 900, fontSize: '0.84rem', color: e.deltaCoins >= 0 ? '#4ade80' : '#fb7185' }}>
                      {e.deltaCoins >= 0 ? `+${e.deltaCoins}` : e.deltaCoins}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'rgba(245,239,230,0.6)' }}>Bal: {e.balanceAfter}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
