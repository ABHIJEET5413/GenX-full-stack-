'use client';

import type { CallQualityLevel } from '../lib/social-types';
import { useLocale } from './app-providers';
import {
  FlipCameraIcon,
  MicIcon,
  MicOffIcon,
  PhoneEndIcon,
  ScreenShareIcon,
  ShieldIcon,
  SpeakerIcon,
  VideoIcon,
  VideoOffIcon,
} from './call-icons';
import s from './call-window.module.css';

export function CallQualityBadge({ connected, quality }: { connected: boolean; quality: CallQualityLevel }) {
  const { tr } = useLocale();
  const qualityText =
    quality === 'good' ? tr('calls.qualityGood') : quality === 'fair' ? tr('calls.qualityFair') : tr('calls.qualityPoor');

  return (
    <span className={s.qualityBadge} title={tr('calls.encryptedNote')}>
      <ShieldIcon />
      {connected && (
        <span className={s.bars} aria-label={qualityText}>
          <span className={`${s.bar} ${quality === 'good' ? s.barGood : quality === 'fair' ? s.barFair : s.barPoor}`} style={{ height: 4 }} />
          <span className={`${s.bar} ${quality === 'good' ? s.barGood : quality === 'fair' ? s.barFair : ''}`} style={{ height: 7 }} />
          <span className={`${s.bar} ${quality === 'good' ? s.barGood : ''}`} style={{ height: 11 }} />
        </span>
      )}
    </span>
  );
}

export function CallControlBar({
  isVideo,
  muted,
  cameraOn,
  screenSharing,
  hasMultipleCameras,
  canScreenShare,
  canSwitchSpeaker,
  audioOutputs,
  selectedAudioOutputId,
  speakerMenuOpen,
  onToggleSpeakerMenu,
  onSelectAudioOutput,
  onToggleMute,
  onToggleCamera,
  onFlipCamera,
  onToggleScreenShare,
  onEnd,
}: {
  isVideo: boolean;
  muted: boolean;
  cameraOn: boolean;
  screenSharing: boolean;
  hasMultipleCameras: boolean;
  canScreenShare: boolean;
  canSwitchSpeaker: boolean;
  audioOutputs: MediaDeviceInfo[];
  selectedAudioOutputId: string;
  speakerMenuOpen: boolean;
  onToggleSpeakerMenu: () => void;
  onSelectAudioOutput: (id: string) => void;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onFlipCamera: () => void;
  onToggleScreenShare: () => void;
  onEnd: () => void;
}) {
  const { tr } = useLocale();

  return (
    <>
      <div className={s.controlPill}>
        <button
          type="button"
          className={`${s.ctrlBtn} ${muted ? s.ctrlBtnDanger : ''}`}
          onClick={onToggleMute}
          aria-label={muted ? tr('calls.unmuteMic') : tr('calls.muteMic')}
          title={`${muted ? tr('calls.unmuteMic') : tr('calls.muteMic')} (M)`}
        >
          {muted ? <MicOffIcon /> : <MicIcon />}
        </button>

        {isVideo && (
          <button
            type="button"
            className={`${s.ctrlBtn} ${!cameraOn ? s.ctrlBtnDanger : ''}`}
            onClick={onToggleCamera}
            aria-label={cameraOn ? tr('calls.camOff') : tr('calls.camOn')}
            title={`${cameraOn ? tr('calls.camOff') : tr('calls.camOn')} (V)`}
          >
            {cameraOn ? <VideoIcon /> : <VideoOffIcon />}
          </button>
        )}

        {isVideo && hasMultipleCameras && (
          <button type="button" className={s.ctrlBtn} onClick={onFlipCamera} aria-label={tr('calls.flipCamera')} title={tr('calls.flipCamera')}>
            <FlipCameraIcon />
          </button>
        )}

        {isVideo && canScreenShare && (
          <button
            type="button"
            className={`${s.ctrlBtn} ${screenSharing ? s.ctrlBtnActive : ''}`}
            onClick={onToggleScreenShare}
            aria-label={screenSharing ? tr('calls.stopScreen') : tr('calls.shareScreen')}
            title={screenSharing ? tr('calls.stopScreen') : tr('calls.shareScreen')}
          >
            <ScreenShareIcon />
          </button>
        )}

        {canSwitchSpeaker && audioOutputs.length > 1 && (
          <button
            type="button"
            className={`${s.ctrlBtn} ${speakerMenuOpen ? s.ctrlBtnActive : ''}`}
            onClick={onToggleSpeakerMenu}
            aria-label={tr('calls.speaker')}
            title={tr('calls.speaker')}
          >
            <SpeakerIcon />
          </button>
        )}

        <button type="button" className={s.endBtn} onClick={onEnd} aria-label={tr('calls.endCall')} title={tr('calls.endCall')}>
          <PhoneEndIcon />
        </button>
      </div>

      {speakerMenuOpen && audioOutputs.length > 1 && (
        <div className={s.speakerMenu}>
          {audioOutputs.map((dev, idx) => (
            <button
              key={dev.deviceId || idx}
              type="button"
              className={`${s.speakerOption} ${dev.deviceId === selectedAudioOutputId ? s.speakerOptionActive : ''}`}
              onClick={() => onSelectAudioOutput(dev.deviceId)}
            >
              {dev.label || `${tr('calls.speaker')} ${idx + 1}`}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
