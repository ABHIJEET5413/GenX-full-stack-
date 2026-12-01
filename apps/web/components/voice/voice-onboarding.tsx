'use client';

import { useState } from 'react';
import { ArrowLeft, Coins, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceSelfProfileDto } from '../../lib/voice-api';
import type { VoiceGender } from '../../lib/voice-catalog';
import { useLocale } from '../app-providers';
import { defaultAvatarConfig, type VoiceAvatarConfig } from './engine/voice-3d-types';
import { VoiceAvatarStudio } from './engine/voice-avatar-studio';
import { playVoiceChime } from './voice-ambient-audio';
import { VoiceAvatarCustomizerPanel } from './voice-avatar-customizer-panel';
import sol from './voice-solaris.module.css';

export function VoiceAgeBlockedScreen({
  title,
  message,
  onExit,
}: {
  title: string;
  message: string;
  onExit: () => void;
}) {
  return (
    <div className={sol.studioSplit} data-testid="voice-age-blocked">
      <div
        style={{
          maxWidth: 460,
          width: '100%',
          padding: 32,
          borderRadius: 24,
          border: '1px solid rgba(248,113,113,0.35)',
          background: 'rgba(15,17,26,0.9)',
          backdropFilter: 'blur(18px)',
          textAlign: 'center',
          display: 'grid',
          gap: 14,
          justifyItems: 'center',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px',
            borderRadius: 999,
            border: '1px solid rgba(248,113,113,0.45)',
            background: 'rgba(248,113,113,0.14)',
            color: '#fecaca',
            fontSize: '0.74rem',
            fontWeight: 800,
          }}
        >
          <ShieldAlert size={14} /> 18+ Safety Gate
        </span>
        <h1 style={{ margin: 0, fontSize: '1.35rem', color: '#f5efe6' }}>{title}</h1>
        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'rgba(245,239,230,0.72)' }}>{message}</p>
        <button type="button" className={sol.ghostBtn} onClick={onExit} data-testid="voice-blocked-back-btn">
          <ArrowLeft size={14} /> Back to GenX
        </button>
      </div>
    </div>
  );
}

export function VoiceOnboarding({
  lockedAccountAgeYears,
  soundMuted,
  onCompleted,
  onUnder18Locked,
  onExit,
}: {
  lockedAccountAgeYears: number | null;
  soundMuted: boolean;
  onCompleted: (profile: VoiceSelfProfileDto, welcomeCoins: number) => void;
  onUnder18Locked: (message: string) => void;
  onExit: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [voiceHandle, setVoiceHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [ageYears, setAgeYears] = useState(lockedAccountAgeYears ? String(lockedAccountAgeYears) : '');
  const [gender, setGender] = useState<VoiceGender>('FEMALE');
  const [avatarConfig, setAvatarConfig] = useState<VoiceAvatarConfig>(() => defaultAvatarConfig('FEMALE'));
  const [bio, setBio] = useState('');
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGenderChange = (nextGender: VoiceGender) => {
    setGender(nextGender);
    if (nextGender === 'MALE' || nextGender === 'FEMALE') {
      setAvatarConfig((prev) => ({ ...prev, base: nextGender }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsedAge = Number(ageYears);
    if (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setError('Enter your valid age.');
      return;
    }
    if (!acceptedRules) {
      setError('Please confirm that you are 18+ and agree to the Community Rules.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await voiceApi.createProfile({
        voiceHandle: voiceHandle.trim().toLowerCase(),
        displayName: displayName.trim(),
        ageYears: parsedAge,
        gender,
        avatarConfig,
        ...(bio.trim() ? { bio: bio.trim() } : {}),
      });
      playVoiceChime('coin', soundMuted);
      if (res.welcomeCoinsGranted > 0) {
        addToast('success', `Welcome to Solaris Penthouse! +${res.welcomeCoinsGranted} Free Welcome Coins credited.`);
      }
      onCompleted(res.profile, res.welcomeCoinsGranted);
    } catch (err: unknown) {
      const eObj = err as { code?: string; serverMessage?: string };
      if (eObj.code === 'VOICE_ROOMS_UNDER_18' || eObj.code === 'VOICE_ROOMS_UNDER_18_LOCKED') {
        onUnder18Locked(eObj.serverMessage || tr('voice.under18Desc'));
        return;
      }
      setError(eObj.serverMessage || 'Could not create your Voice Profile. Check your username and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${sol.shell} ${sol.studioSplit}`} data-testid="voice-onboarding">
      <div className={sol.studioCard}>
        {/* Left: Live 3D Avatar Preview Studio */}
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 999,
                background: 'rgba(229,184,105,0.16)',
                border: '1px solid rgba(229,184,105,0.38)',
                color: '#f7dba0',
                fontSize: '0.74rem',
                fontWeight: 800,
              }}
            >
              <Coins size={14} /> 200 Free Welcome Coins
            </span>
            <button type="button" className={sol.ghostBtn} style={{ height: 32, padding: '0 12px' }} onClick={onExit}>
              <ArrowLeft size={13} /> Exit
            </button>
          </div>
          <VoiceAvatarStudio
            config={avatarConfig}
            height={520}
            label={`${avatarConfig.base === 'FEMALE' ? 'Female' : 'Male'} Penthouse Avatar`}
          />
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(245,239,230,0.6)', lineHeight: 1.45 }}>
            Your Voice Identity & 3D Avatar are completely separate from your main GenX profile. You can change your wardrobe anytime later from Voice Profile.
          </p>
        </div>

        {/* Right: Separate Voice Profile Form & 3D Wardrobe Customizer */}
        <form style={{ display: 'grid', gap: 13, alignContent: 'start' }} onSubmit={(e) => void handleSubmit(e)}>
          <div>
            <div className={sol.brandEyebrow}>Solaris Penthouse · 18+ Voice Identity</div>
            <h1 style={{ margin: '4px 0 4px', fontSize: '1.5rem', fontWeight: 800, color: '#f5efe6' }}>
              Design Your 3D Persona
            </h1>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(245,239,230,0.68)' }}>
              Choose a separate Voice handle, confirm 18+ eligibility, and style your 3D character before stepping into the lounge.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: 10 }}>
            <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
              Voice Handle
              <input
                className={sol.searchInput}
                value={voiceHandle}
                onChange={(e) => setVoiceHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="aurora_echo"
                minLength={3}
                maxLength={20}
                required
                data-testid="voice-onboard-handle"
              />
            </label>
            <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
              Display Name
              <input
                className={sol.searchInput}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Shown in 3D hall"
                minLength={2}
                maxLength={30}
                required
                data-testid="voice-onboard-name"
              />
            </label>
            <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
              Age (18+)
              <input
                type="number"
                className={sol.searchInput}
                value={ageYears}
                onChange={(e) => setAgeYears(e.target.value)}
                disabled={lockedAccountAgeYears !== null}
                min={1}
                max={120}
                placeholder="18+"
                required
                data-testid="voice-onboard-age"
              />
            </label>
          </div>

          <div style={{ display: 'grid', gap: 6 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
              Gender (Locked after setup — sets your 3D avatar base)
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
              {([
                ['FEMALE', 'Female'],
                ['MALE', 'Male'],
                ['NON_BINARY', 'Non-Binary'],
                ['PREFER_NOT_TO_SAY', 'Prefer not to say'],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleGenderChange(val)}
                  data-testid={`voice-onboard-gender-${val}`}
                  style={{
                    height: 36,
                    borderRadius: 11,
                    border: gender === val ? '1.5px solid #e5b869' : '1px solid rgba(245,239,230,0.16)',
                    background: gender === val ? 'rgba(229,184,105,0.2)' : 'rgba(18,21,33,0.75)',
                    color: gender === val ? '#f7dba0' : '#f5efe6',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <VoiceAvatarCustomizerPanel value={avatarConfig} lockedGender={gender} onChange={setAvatarConfig} />

          <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
            Short Bio (Optional)
            <input
              className={sol.searchInput}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={120}
              placeholder="Late-night acoustic conversations & penthouse lounge"
              data-testid="voice-onboard-bio"
            />
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 12,
              border: '1px solid rgba(229,184,105,0.2)',
              background: 'rgba(229,184,105,0.06)',
              fontSize: '0.76rem',
              lineHeight: 1.45,
              color: 'rgba(245,239,230,0.82)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={acceptedRules}
              onChange={(e) => setAcceptedRules(e.target.checked)}
              style={{ marginTop: 3 }}
              data-testid="voice-onboard-rules"
            />
            <span>
              <ShieldCheck size={14} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle', color: '#e5b869' }} />
              {tr('voice.rulesAgree')}
            </span>
          </label>

          {error && (
            <div
              role="alert"
              data-testid="voice-onboard-error"
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid rgba(248,113,113,0.45)',
                background: 'rgba(248,113,113,0.14)',
                color: '#fecaca',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className={sol.goldBtn}
            style={{ height: 44, justifyContent: 'center', fontSize: '0.9rem' }}
            disabled={submitting}
            data-testid="voice-onboard-submit"
          >
            <Sparkles size={16} /> {submitting ? 'Entering Solaris Penthouse…' : 'Create 3D Voice Profile & Claim 200 Coins'}
          </button>
        </form>
      </div>
    </div>
  );
}
