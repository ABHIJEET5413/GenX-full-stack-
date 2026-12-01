'use client';

import { Sliders, Sparkles, Volume2, X } from 'lucide-react';
import { useLocale } from '../app-providers';
import type { WatchEffectsMode } from './watch-effects-canvas';
import type { WatchDeviceLists } from './watch-media-engine';

export function WatchDevicesModal({
  open,
  devices,
  selectedMicId,
  selectedCamId,
  selectedSpeakerId,
  videoVolume,
  voicesVolume,
  autoDuck,
  pushToTalk,
  effectsMode,
  effectSounds,
  onSelectMic,
  onSelectCam,
  onSelectSpeaker,
  onVideoVolume,
  onVoicesVolume,
  onAutoDuck,
  onPushToTalk,
  onEffectsMode,
  onEffectSounds,
  onClose,
}: {
  open: boolean;
  devices: WatchDeviceLists;
  selectedMicId: string;
  selectedCamId: string;
  selectedSpeakerId: string;
  videoVolume: number;
  voicesVolume: number;
  autoDuck: boolean;
  pushToTalk: boolean;
  effectsMode: WatchEffectsMode;
  effectSounds: boolean;
  onSelectMic: (id: string) => void;
  onSelectCam: (id: string) => void;
  onSelectSpeaker: (id: string) => void;
  onVideoVolume: (v: number) => void;
  onVoicesVolume: (v: number) => void;
  onAutoDuck: (v: boolean) => void;
  onPushToTalk: (v: boolean) => void;
  onEffectsMode: (mode: WatchEffectsMode) => void;
  onEffectSounds: (v: boolean) => void;
  onClose: () => void;
}) {
  const { tr } = useLocale();
  if (!open) return null;

  const selectStyle: React.CSSProperties = {
    width: '100%',
    height: 36,
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.15)',
    background: '#1b1c2e',
    color: '#fff',
    padding: '0 10px',
    fontSize: '0.82rem',
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 1250, background: 'rgba(5, 6, 12, 0.76)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      role="dialog"
      aria-modal="true"
      aria-label={tr('watch.devicesTitle')}
      onClick={onClose}
      data-testid="watch-devices-modal"
    >
      <div
        style={{ width: 'min(440px, 100%)', maxHeight: '88vh', overflowY: 'auto', borderRadius: 22, border: '1px solid rgba(255,255,255,0.14)', background: '#121220', color: '#f4f4fb', padding: 20, display: 'grid', gap: 13 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={16} aria-hidden="true" />
            {tr('watch.devicesTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('upload.close')}
            style={{ width: 32, height: 32, borderRadius: 999, border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.06)', color: '#fff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={16} />
          </button>
        </div>

        <label style={{ display: 'grid', gap: 5, fontSize: '0.8rem', fontWeight: 700 }}>
          <span><Volume2 size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />{tr('watch.videoVolume')}: {Math.round(videoVolume * 100)}%</span>
          <input type="range" min={0} max={100} value={Math.round(videoVolume * 100)} onChange={(e) => onVideoVolume(Number(e.target.value) / 100)} style={{ accentColor: '#ff2e93' }} data-testid="watch-video-vol-slider" />
        </label>

        <label style={{ display: 'grid', gap: 5, fontSize: '0.8rem', fontWeight: 700 }}>
          <span><Volume2 size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />{tr('watch.voicesVolume')}: {Math.round(voicesVolume * 100)}%</span>
          <input type="range" min={0} max={100} value={Math.round(voicesVolume * 100)} onChange={(e) => onVoicesVolume(Number(e.target.value) / 100)} style={{ accentColor: '#34d399' }} data-testid="watch-voices-vol-slider" />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600 }}>
          <span>{tr('watch.autoDuck')}</span>
          <input type="checkbox" checked={autoDuck} onChange={(e) => onAutoDuck(e.target.checked)} />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600 }}>
          <span>{tr('watch.pushToTalkLabel')}</span>
          <input type="checkbox" checked={pushToTalk} onChange={(e) => onPushToTalk(e.target.checked)} data-testid="watch-ptt-toggle" />
        </label>

        <div style={{ display: 'grid', gap: 6, paddingTop: 4, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={13} color="#f472b6" /> {tr('watch.effectsPreferenceLabel')}
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {(['full', 'subtle', 'off'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onEffectsMode(m)}
                data-testid={`watch-effects-mode-${m}`}
                style={{
                  height: 32,
                  borderRadius: 10,
                  border: `1px solid ${effectsMode === m ? '#ff2e93' : 'rgba(255,255,255,0.14)'}`,
                  background: effectsMode === m ? 'rgba(255,46,147,0.22)' : 'rgba(255,255,255,0.05)',
                  color: '#fff',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
            <span>{tr('watch.effectSoundsLabel')}</span>
            <input type="checkbox" checked={effectSounds} onChange={(e) => onEffectSounds(e.target.checked)} data-testid="watch-effect-sounds-toggle" />
          </label>
        </div>

        <label style={{ display: 'grid', gap: 5, fontSize: '0.78rem', fontWeight: 700 }}>
          <span>Microphone</span>
          <select value={selectedMicId} onChange={(e) => onSelectMic(e.target.value)} style={selectStyle}>
            <option value="">Default microphone</option>
            {devices.audioInputs.map((d, i) => (
              <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Microphone ${i + 1}`}</option>
            ))}
          </select>
        </label>

        <label style={{ display: 'grid', gap: 5, fontSize: '0.78rem', fontWeight: 700 }}>
          <span>Camera</span>
          <select value={selectedCamId} onChange={(e) => onSelectCam(e.target.value)} style={selectStyle}>
            <option value="">Default camera</option>
            {devices.videoInputs.map((d, i) => (
              <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>
            ))}
          </select>
        </label>

        {devices.audioOutputs.length > 0 && (
          <label style={{ display: 'grid', gap: 5, fontSize: '0.78rem', fontWeight: 700 }}>
            <span>Speaker output</span>
            <select value={selectedSpeakerId} onChange={(e) => onSelectSpeaker(e.target.value)} style={selectStyle}>
              <option value="">Default speaker</option>
              {devices.audioOutputs.map((d, i) => (
                <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Speaker ${i + 1}`}</option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
}
