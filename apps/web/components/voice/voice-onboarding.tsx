'use client';

import { useState } from 'react';
import { ArrowLeft, Coins, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceSelfProfileDto } from '../../lib/voice-api';
import type { VoiceGender } from '../../lib/voice-catalog';
import { useLocale } from '../app-providers';
import { playVoiceChime } from './voice-ambient-audio';
import { VoiceAvatarCropper } from './voice-avatar-cropper';
import s from './voice-onboarding.module.css';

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
    <div className={s.realmBackdrop} data-testid="voice-age-blocked">
      <div className={`${s.card} ${s.gateCenter}`}>
        <div className={s.headerBadge} style={{ borderColor: 'rgba(248,113,113,0.45)', background: 'rgba(248,113,113,0.14)', color: '#fecaca' }}>
          <ShieldAlert size={15} /> 18+ Safety Gate
        </div>
        <h1 className={s.title}>{title}</h1>
        <p className={s.sub}>{message}</p>
        <button type="button" className={s.secondaryBtn} onClick={onExit} data-testid="voice-blocked-back-btn">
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
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [bio, setBio] = useState('');
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
        ...(avatarUrl ? { avatarUrl } : {}),
        ...(bio.trim() ? { bio: bio.trim() } : {}),
      });
      playVoiceChime('coin', soundMuted);
      if (res.welcomeCoinsGranted > 0) {
        addToast('success', `Welcome to the Aether Realm! +${res.welcomeCoinsGranted} free Welcome Coins credited.`);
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
    <div className={s.realmBackdrop} data-testid="voice-onboarding">
      <div className={s.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className={s.headerBadge}>
            <Coins size={14} /> {tr('voice.welcomeBonusBadge')}
          </span>
          <button type="button" className={s.secondaryBtn} onClick={onExit}>
            <ArrowLeft size={14} /> {tr('voice.exitRealm')}
          </button>
        </div>

        <div style={{ display: 'grid', gap: 6 }}>
          <h1 className={s.title}>{tr('voice.onboardingTitle')}</h1>
          <p className={s.sub}>{tr('voice.onboardingSubtitle')}</p>
        </div>

        <form className={s.formGrid} onSubmit={(e) => void handleSubmit(e)}>
          <VoiceAvatarCropper value={avatarUrl} onChange={setAvatarUrl} />

          <div className={s.twoCol}>
            <label className={s.field}>
              <span className={s.label}>{tr('voice.handleLabel')}</span>
              <input
                className={s.input}
                value={voiceHandle}
                onChange={(e) => setVoiceHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="e.g. aurora_echo"
                minLength={3}
                maxLength={20}
                required
                data-testid="voice-onboard-handle"
              />
            </label>
            <label className={s.field}>
              <span className={s.label}>{tr('voice.displayNameLabel')}</span>
              <input
                className={s.input}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Name shown on seats"
                minLength={2}
                maxLength={30}
                required
                data-testid="voice-onboard-name"
              />
            </label>
          </div>

          <label className={s.field}>
            <span className={s.label}>
              {tr('voice.ageLabel')} {lockedAccountAgeYears ? `(Verified from account: ${lockedAccountAgeYears})` : ''}
            </span>
            <input
              type="number"
              className={s.input}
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

          <div className={s.field}>
            <span className={s.label}>{tr('voice.genderLabel')}</span>
            <div className={s.genderGrid}>
              {([
                ['MALE', tr('voice.genderMale')],
                ['FEMALE', tr('voice.genderFemale')],
                ['NON_BINARY', tr('voice.genderNonBinary')],
                ['PREFER_NOT_TO_SAY', tr('voice.genderPreferNot')],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`${s.genderBtn} ${gender === val ? s.genderBtnActive : ''}`}
                  onClick={() => setGender(val)}
                  data-testid={`voice-onboard-gender-${val}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className={s.field}>
            <span className={s.label}>{tr('voice.bioLabel')}</span>
            <input
              className={s.input}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={120}
              placeholder="Late-night story listener & acoustic vibes"
              data-testid="voice-onboard-bio"
            />
          </label>

          <label className={s.rulesBox}>
            <input
              type="checkbox"
              checked={acceptedRules}
              onChange={(e) => setAcceptedRules(e.target.checked)}
              style={{ marginTop: 3 }}
              data-testid="voice-onboard-rules"
            />
            <span>
              <ShieldCheck size={14} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle', color: '#2dd4bf' }} />
              {tr('voice.rulesAgree')}
            </span>
          </label>

          {error && <div className={s.errorBox} role="alert" data-testid="voice-onboard-error">{error}</div>}

          <button type="submit" className={s.primaryBtn} disabled={submitting} data-testid="voice-onboard-submit">
            <Sparkles size={16} /> {submitting ? 'Entering Realm…' : tr('voice.createProfileBtn')}
          </button>
        </form>
      </div>
    </div>
  );
}
