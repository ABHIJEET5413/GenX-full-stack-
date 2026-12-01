'use client';

import { useState } from 'react';
import { Lock, Save, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceSelfProfileDto } from '../../lib/voice-api';
import { VoiceAvatarCropper } from './voice-avatar-cropper';
import s from './voice-onboarding.module.css';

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
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl);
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
        ...(voiceHandle.trim().toLowerCase() !== profile.voiceHandle ? { voiceHandle: voiceHandle.trim().toLowerCase() } : {}),
        displayName: displayName.trim(),
        bio: bio.trim(),
        avatarUrl,
      });
      onUpdated(res.profile);
      addToast('success', 'Voice Profile saved!');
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
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 1300, background: 'rgba(2,4,12,0.78)', backdropFilter: 'blur(10px)', display: 'grid', placeItems: 'center', padding: 16 }}
      onClick={onClose}
      data-testid="voice-profile-editor-modal"
    >
      <div className={s.card} style={{ maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className={s.title} style={{ fontSize: '1.2rem' }}>Edit Voice Profile</h2>
          <button type="button" className={s.secondaryBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <form className={s.formGrid} onSubmit={(e) => void saveProfile(e)}>
          <VoiceAvatarCropper value={avatarUrl} onChange={setAvatarUrl} />
          <div className={s.twoCol}>
            <label className={s.field}>
              <span className={s.label}>
                Voice Username {profile.handleEditCooldownUntil ? '(7-day cooldown active)' : ''}
              </span>
              <input
                className={s.input}
                value={voiceHandle}
                disabled={Boolean(profile.handleEditCooldownUntil)}
                onChange={(e) => setVoiceHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                minLength={3}
                maxLength={20}
              />
            </label>
            <label className={s.field}>
              <span className={s.label}>Display Name</span>
              <input className={s.input} value={displayName} onChange={(e) => setDisplayName(e.target.value)} minLength={2} maxLength={30} />
            </label>
          </div>
          <label className={s.field}>
            <span className={s.label}>Bio</span>
            <input className={s.input} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={120} />
          </label>
          <button type="submit" className={s.primaryBtn} disabled={saving}>
            <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </form>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 14, display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'rgba(226,232,240,0.75)' }}>
            <span><Lock size={13} style={{ display: 'inline', marginRight: 5 }} /> Age ({profile.ageYears}) & Gender ({profile.gender}) are locked for room safety.</span>
            <button type="button" className={s.secondaryBtn} onClick={() => setCorrOpen((v) => !v)}>
              {corrOpen ? 'Hide' : 'Request correction'}
            </button>
          </div>
          {corrOpen && (
            <form className={s.formGrid} onSubmit={(e) => void submitCorrection(e)}>
              <div className={s.twoCol}>
                <select className={s.input} value={corrField} onChange={(e) => setCorrField(e.target.value as 'AGE' | 'GENDER')}>
                  <option value="GENDER">Gender</option>
                  <option value="AGE">Age</option>
                </select>
                <input className={s.input} value={corrValue} onChange={(e) => setCorrValue(e.target.value)} placeholder="Correct value" required />
              </div>
              <input className={s.input} value={corrReason} onChange={(e) => setCorrReason(e.target.value)} placeholder="Briefly explain the mistake (min 8 chars)" minLength={8} required />
              <button type="submit" className={s.secondaryBtn}>Submit correction ticket</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
