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
import { playVoiceChime } from './voice-ambient-audio';
import s from './voice-lobby.module.css';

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

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    void loadAll();
  }, [open, loadAll]);

  useEffect(() => {
    if (!open) return;
    if (tab === 'GIFTS') {
      void voiceApi.listGiftHistory(giftDir).then((r) => setGifts(r.items)).catch(() => undefined);
    } else if (tab === 'LEDGER') {
      void voiceApi.listLedger().then((r) => setLedger(r.items)).catch(() => undefined);
    }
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
      } else {
        addToast('info', res.label);
      }
      onBalanceChange(res.coinBalance);
      await loadAll();
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not claim reward.');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className={s.modalBackdrop} onClick={onClose} data-testid="voice-missions-modal">
      <div className={s.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Coins size={18} color="#fbbf24" /> Free Coins, Missions & History
          </h2>
          <button type="button" className={s.ghostBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className={`${s.tabBtn} ${tab === 'MISSIONS' ? s.tabBtnActive : ''}`} onClick={() => setTab('MISSIONS')}>
            <Sparkles size={13} /> Missions & Daily
          </button>
          <button type="button" className={`${s.tabBtn} ${tab === 'GIFTS' ? s.tabBtnActive : ''}`} onClick={() => setTab('GIFTS')} data-testid="voice-tab-gift-history">
            <Gift size={13} /> Gift History
          </button>
          <button type="button" className={`${s.tabBtn} ${tab === 'LEDGER' ? s.tabBtnActive : ''}`} onClick={() => setTab('LEDGER')} data-testid="voice-tab-ledger">
            <History size={13} /> Coin Ledger
          </button>
        </div>

        {tab === 'MISSIONS' && data && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 16, background: 'linear-gradient(135deg, rgba(251,191,36,0.16), rgba(45,212,191,0.12))', border: '1px solid rgba(251,191,36,0.38)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 900, fontSize: '0.94rem', color: '#fef08a' }}>
                  Daily Streak: Day {data.dailyStreak || 0} · Balance: {data.coinBalance.toLocaleString()} coins
                </div>
                <div style={{ fontSize: '0.76rem', color: 'rgba(226,232,240,0.78)' }}>
                  Active room-time coins today: {data.roomTimeCoinsToday}/{data.roomTimeDailyCap} · 100% free economy
                </div>
              </div>
              <button
                type="button"
                className={s.createBtn}
                disabled={!data.canClaimDaily || busyKey === 'DAILY_CHECKIN'}
                onClick={() => void claim('DAILY_CHECKIN')}
                data-testid="voice-daily-claim-btn"
              >
                <Coins size={14} /> {data.canClaimDaily ? `Claim +${data.nextDailyRewardCoins}` : 'Claimed Today'}
              </button>
            </div>

            {(['DAILY', 'WEEKLY', 'ONE_TIME'] as const).map((period) => (
              <div key={period} style={{ display: 'grid', gap: 7 }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', color: '#5eead4', textTransform: 'uppercase' }}>
                  {period === 'DAILY' ? 'Daily Tasks' : period === 'WEEKLY' ? 'Weekly Quests' : 'First-Time Milestones'}
                </span>
                {data.missions.filter((m) => m.period === period).map((m) => (
                  <div
                    key={m.id}
                    style={{ padding: '10px 12px', borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                    data-testid={`voice-mission-${m.id}`}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>{m.icon} {m.title} <span style={{ color: '#fde68a' }}>+{m.rewardCoins}</span></div>
                      <div style={{ fontSize: '0.73rem', color: 'rgba(226,232,240,0.68)' }}>{m.description} ({m.progress}/{m.target})</div>
                      <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.1)', marginTop: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(100, Math.round((m.progress / m.target) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, #fbbf24, #2dd4bf)' }} />
                      </div>
                    </div>
                    {m.claimed ? (
                      <span style={{ fontSize: '0.74rem', color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}><CheckCircle2 size={14} /> Claimed</span>
                    ) : (
                      <button
                        type="button"
                        className={m.claimable ? s.createBtn : s.ghostBtn}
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
                <button key={d} type="button" className={`${s.tagChip} ${giftDir === d ? s.tagChipActive : ''}`} onClick={() => setGiftDir(d)}>
                  {d === 'ALL' ? 'All' : d === 'RECEIVED' ? 'Received' : 'Sent'}
                </button>
              ))}
            </div>
            {gifts.length === 0 ? (
              <div className={s.emptyPanel} style={{ padding: 24 }}>No gift history yet. Send or receive a gift in any Voice Room!</div>
            ) : (
              gifts.map((g) => (
                <div key={g.id} style={{ padding: '10px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>
                      {g.giftEmoji} {g.quantity}× {g.giftName} {g.comboCount > 1 ? `(×${g.comboCount})` : ''}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'rgba(226,232,240,0.68)' }}>
                      {g.direction === 'SENT' ? 'To' : 'From'} {g.counterparty.levelEmoji} {g.counterparty.displayName} · {g.roomTitle}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.76rem', fontWeight: 800, color: g.direction === 'RECEIVED' ? '#5eead4' : '#fde68a' }}>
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
              <div className={s.emptyPanel} style={{ padding: 24 }}>No coin transactions yet.</div>
            ) : (
              ledger.map((e) => (
                <div key={e.id} style={{ padding: '9px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{e.reason.replace(/_/g, ' ')}</div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(226,232,240,0.58)' }}>{new Date(e.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 900, fontSize: '0.84rem', color: e.deltaCoins >= 0 ? '#34d399' : '#fb7185' }}>
                      {e.deltaCoins >= 0 ? `+${e.deltaCoins}` : e.deltaCoins}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'rgba(226,232,240,0.6)' }}>Bal: {e.balanceAfter}</div>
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
