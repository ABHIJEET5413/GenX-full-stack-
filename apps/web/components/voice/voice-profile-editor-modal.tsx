'use client';

import { useState } from 'react';
import { Lock, Save, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceSelfProfileDto } from '../../lib/voice-api';
import { normalizeClientAvatarConfig, type VoiceAvatarConfig } from './engine/voice-3d-types';
import { VoiceAvatarStudio } from './engine/voice-avatar-studio';
import { VoiceAvatarCustomizerPanel } from './voice-avatar-customizer-panel';
import sol from './voice-solaris.module.css';

export function VoiceProfileEditorModal({
  profile,
  onUpdated,
  onClose,
}: {
  profile: VoiceSelfProfileDto;
  onUpdated: (p: VoiceSelfProfileDto) => void;
  onClose: () => void;
}) {
  const { addToast } = useToast();
  const [voiceHandle, setVoiceHandle] = useState(profile.voiceHandle);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarConfig, setAvatarConfig] = useState<VoiceAvatarConfig>(() =>
    normalizeClientAvatarConfig(profile.avatarConfig, profile.gender),
  );
  const [saving, setSaving] = useState(false);

  const [corrField, setCorrField] = useState<'AGE' | 'GENDER'>('GENDER');
  const [corrValue, setCorrValue] = useState('');
  const [corrReason, setCorrReason] = useState('');
  const [corrOpen, setCorrOpen] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await voiceApi.updateProfile({
        ...(voiceHandle.trim().toLowerCase() !== profile.voiceHandle
          ? { voiceHandle: voiceHandle.trim().toLowerCase() }
          : {}),
        displayName: displayName.trim(),
        bio: bio.trim(),
        avatarConfig,
      });
      onUpdated(res.profile);
      addToast('success', 'Voice Profile & 3D Avatar saved!');
      onClose();
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const submitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await voiceApi.submitCorrection(corrField, corrValue.trim(), corrReason.trim());
      addToast('success', 'Correction request submitted for Trust & Safety review.');
      setCorrOpen(false);
      setCorrValue('');
      setCorrReason('');
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not submit request.');
    }
  };

  return (
    <div className={sol.modalOverlay} onClick={onClose} data-testid="voice-profile-editor-modal">
      <div
        className={sol.studioCard}
        style={{ maxHeight: '92vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <VoiceAvatarStudio
            config={avatarConfig}
            height={470}
            label={`${profile.displayName}'s 3D Avatar`}
          />
          <div style={{ fontSize: '0.76rem', color: 'rgba(245,239,230,0.64)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Lock size={13} color="#e5b869" />
            <span>Age ({profile.ageYears}) & Gender ({profile.gender}) are permanently locked for room safety.</span>
          </div>
          <button type="button" className={sol.ghostBtn} style={{ width: 'fit-content', height: 32 }} onClick={() => setCorrOpen((v) => !v)}>
            {corrOpen ? 'Hide correction form' : 'Request Age/Gender correction'}
          </button>
          {corrOpen && (
            <form style={{ display: 'grid', gap: 8 }} onSubmit={(e) => void submitCorrection(e)}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <select className={sol.selectInput} value={corrField} onChange={(e) => setCorrField(e.target.value as 'AGE' | 'GENDER')}>
                  <option value="GENDER">Gender</option>
                  <option value="AGE">Age</option>
                </select>
                <input className={sol.searchInput} value={corrValue} onChange={(e) => setCorrValue(e.target.value)} placeholder="Correct value" required />
              </div>
              <input className={sol.searchInput} value={corrReason} onChange={(e) => setCorrReason(e.target.value)} placeholder="Explain briefly (min 8 chars)" minLength={8} required />
              <button type="submit" className={sol.ghostBtn}>Submit ticket</button>
            </form>
          )}
        </div>

        <form style={{ display: 'grid', gap: 13, alignContent: 'start' }} onSubmit={(e) => void saveProfile(e)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className={sol.brandEyebrow}>Voice Identity & 3D Wardrobe</div>
              <h2 style={{ margin: '2px 0 0', fontSize: '1.25rem', fontWeight: 800 }}>Edit Voice Profile</h2>
            </div>
            <button type="button" className={sol.ghostBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
              Voice Handle {profile.handleEditCooldownUntil ? '(7-day cooldown)' : ''}
              <input
                className={sol.searchInput}
                value={voiceHandle}
                disabled={Boolean(profile.handleEditCooldownUntil)}
                onChange={(e) => setVoiceHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                minLength={3}
                maxLength={20}
              />
            </label>
            <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
              Display Name
              <input className={sol.searchInput} value={displayName} onChange={(e) => setDisplayName(e.target.value)} minLength={2} maxLength={30} />
            </label>
          </div>

          <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
            Bio
            <input className={sol.searchInput} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={120} />
          </label>

          <VoiceAvatarCustomizerPanel value={avatarConfig} lockedGender={profile.gender} onChange={setAvatarConfig} />

          <button type="submit" className={sol.goldBtn} style={{ height: 42, justifyContent: 'center' }} disabled={saving} data-testid="voice-profile-save-btn">
            <Save size={15} /> {saving ? 'Saving…' : 'Save Profile & 3D Look'}
          </button>
        </form>
      </div>
    </div>
  );
}
