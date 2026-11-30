'use client';

import { Sliders, Volume2, X } from 'lucide-react';
import { useLocale } from '../app-providers';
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
  onSelectMic,
  onSelectCam,
  onSelectSpeaker,
  onVideoVolume,
  onVoicesVolume,
  onAutoDuck,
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
  onSelectMic: (id: string) => void;
  onSelectCam: (id: string) => void;
  onSelectSpeaker: (id: string) => void;
  onVideoVolume: (v: number) => void;
  onVoicesVolume: (v: number) => void;
  onAutoDuck: (v: boolean) => void;
  onClose: () => void;
}) {
  const { tr } = useLocale();
  if (!open) return null;

  const boxStyle: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    zIndex: 1250,
    background: 'rgba(5, 6, 12, 0.76)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  };

  const cardStyle: React.CSSProperties = {
    width: 'min(430px, 100%)',
    borderRadius: 20,
    border: '1px solid rgba(255,255,255,0.14)',
    background: '#121220',
    color: '#f4f4fb',
    padding: 20,
    display: 'grid',
    gap: 14,
  };

  const selectStyle: React.CSSProperties = {
    width: '100%',
    height: 38,
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.15)',
    background: '#1b1c2e',
    color: '#fff',
    padding: '0 10px',
    fontSize: '0.84rem',
  };

  return (
    <div style={boxStyle} role="dialog" aria-modal="true" aria-label={tr('watch.devicesTitle')} onClick={onClose} data-testid="watch-devices-modal">
      <div style={cardStyle} onClick={(e) => e.stopPropagation()}>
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

        <label style={{ display: 'grid', gap: 6, fontSize: '0.8rem', fontWeight: 700 }}>
          <span><Volume2 size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />{tr('watch.videoVolume')}: {Math.round(videoVolume * 100)}%</span>
          <input type="range" min={0} max={100} value={Math.round(videoVolume * 100)} onChange={(e) => onVideoVolume(Number(e.target.value) / 100)} style={{ accentColor: '#ff2e93' }} data-testid="watch-video-vol-slider" />
        </label>

        <label style={{ display: 'grid', gap: 6, fontSize: '0.8rem', fontWeight: 700 }}>
          <span><Volume2 size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />{tr('watch.voicesVolume')}: {Math.round(voicesVolume * 100)}%</span>
          <input type="range" min={0} max={100} value={Math.round(voicesVolume * 100)} onChange={(e) => onVoicesVolume(Number(e.target.value) / 100)} style={{ accentColor: '#34d399' }} data-testid="watch-voices-vol-slider" />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600 }}>
          <span>{tr('watch.autoDuck')}</span>
          <input type="checkbox" checked={autoDuck} onChange={(e) => onAutoDuck(e.target.checked)} />
        </label>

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
