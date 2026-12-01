'use client';

import { useRef, useState } from 'react';
import { Camera, Check, Upload, ZoomIn } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi } from '../../lib/voice-api';
import s from './voice-onboarding.module.css';

export function VoiceAvatarCropper({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string) => void;
}) {
  const { addToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [rawDataUrl, setRawDataUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('error', 'Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Image must be 5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRawDataUrl(String(reader.result));
      setZoom(1.1);
      setOffsetX(0);
      setOffsetY(0);
    };
    reader.readAsDataURL(file);
  };

  const applyCropAndUpload = async () => {
    const img = imgRef.current;
    if (!img || !rawDataUrl) return;
    setUploading(true);
    try {
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const minDim = Math.min(img.naturalWidth || size, img.naturalHeight || size);
      const cropSpan = minDim / zoom;
      const cx = (img.naturalWidth || size) / 2 - (offsetX / 100) * cropSpan * 0.45;
      const cy = (img.naturalHeight || size) / 2 - (offsetY / 100) * cropSpan * 0.45;
      const sx = Math.max(0, Math.min((img.naturalWidth || size) - cropSpan, cx - cropSpan / 2));
      const sy = Math.max(0, Math.min((img.naturalHeight || size) - cropSpan, cy - cropSpan / 2));
      ctx.drawImage(img, sx, sy, cropSpan, cropSpan, 0, 0, size, size);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.88));
      if (!blob) throw new Error('Failed to encode avatar.');
      const res = await voiceApi.uploadAvatar(blob);
      onChange(res.avatarUrl);
      setRawDataUrl(null);
      addToast('success', 'Voice photo updated!');
    } catch (err: unknown) {
      const msg = (err as { serverMessage?: string })?.serverMessage || 'Could not upload photo.';
      addToast('error', msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={s.cropWrap}>
      <div className={s.avatarPreviewRow}>
        <div className={s.avatarPreviewCircle}>
          {value ? <img src={value} alt="Voice avatar" className={s.avatarPreviewImg} /> : <Camera size={24} />}
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={(e) => handleFile(e.target.files?.[0])}
            data-testid="voice-avatar-file-input"
          />
          <button type="button" className={s.secondaryBtn} onClick={() => fileRef.current?.click()} data-testid="voice-avatar-pick-btn">
            <Upload size={14} /> {value ? 'Change photo' : 'Upload & crop photo'}
          </button>
          <span style={{ fontSize: '0.73rem', color: 'rgba(226,232,240,0.62)' }}>
            JPG/PNG/WebP up to 5 MB · separate from your main GenX photo
          </span>
        </div>
      </div>

      {rawDataUrl && (
        <div className={s.cropBox} data-testid="voice-avatar-cropper">
          <div className={s.cropStage}>
            <img
              ref={imgRef}
              src={rawDataUrl}
              alt="Crop preview"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${zoom}) translate(${offsetX * 0.35}%, ${offsetY * 0.35}%)`,
              }}
            />
          </div>
          <div className={s.cropSliders}>
            <label className={s.sliderLabel}>
              <span><ZoomIn size={13} /> Zoom</span>
              <input type="range" min={1} max={2.4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </label>
            <label className={s.sliderLabel}>
              <span>Horizontal</span>
              <input type="range" min={-50} max={50} step={1} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
            </label>
            <label className={s.sliderLabel}>
              <span>Vertical</span>
              <input type="range" min={-50} max={50} step={1} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className={s.primaryBtn} disabled={uploading} onClick={() => void applyCropAndUpload()} data-testid="voice-avatar-crop-apply">
                <Check size={14} /> {uploading ? 'Uploading…' : 'Use cropped photo'}
              </button>
              <button type="button" className={s.secondaryBtn} onClick={() => setRawDataUrl(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
