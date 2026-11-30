'use client';

import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from 'react';
import { Button, Modal, useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { socialApi } from '../lib/social-api';
import { useAuth, useLocale } from './app-providers';
import styles from './avatar-photo-sheet.module.css';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VIEW_SIZE = 280;
const CROP_DIAMETER = 252;

type SheetStep = 'menu' | 'crop' | 'confirmRemove';

export function ProfileAvatarCircle({
  avatarUrl,
  name,
  username,
  size = 150,
  storyRing = false,
  onClick,
  ariaLabel,
  className = '',
}: {
  avatarUrl: string | null | undefined;
  name: string;
  username: string;
  size?: number | undefined;
  storyRing?: boolean | undefined;
  onClick?: (() => void) | undefined;
  ariaLabel?: string | undefined;
  className?: string | undefined;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const initial = (name?.trim()[0] || username?.trim()[0] || 'G').toUpperCase();
  const hasPhoto = Boolean(avatarUrl) && !imgFailed;
  const content = hasPhoto ? (
    <img
      src={avatarUrl ?? ''}
      alt={ariaLabel ?? `${username} profile photo`}
      width={size}
      height={size}
      onError={() => setImgFailed(true)}
      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }}
    />
  ) : (
    <span
      aria-hidden="true"
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        fontFamily: "var(--font-display, 'Outfit', sans-serif)",
        fontWeight: 700,
        fontSize: Math.round(size * 0.38),
        color: 'var(--ink)',
        background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent) 26%, var(--surfaceElevated)), color-mix(in srgb, var(--accentViolet, #8b5cf6) 28%, var(--surfaceElevated)))',
        border: '1.5px solid color-mix(in srgb, var(--accent) 42%, var(--line))',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        userSelect: 'none',
      }}
    >
      {initial}
    </span>
  );

  const ringStyle = storyRing
    ? { padding: 4, background: 'linear-gradient(135deg, var(--accent), #f58529, #dd2a7b)', borderRadius: '50%' }
    : undefined;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel ?? 'Change profile photo'}
        className={className}
        style={{
          width: size,
          height: size,
          padding: 0,
          border: '2px solid var(--line)',
          borderRadius: '50%',
          background: 'var(--surface)',
          cursor: 'pointer',
          overflow: 'hidden',
          flexShrink: 0,
          ...ringStyle,
        }}
      >
        <span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden' }}>
          {content}
        </span>
      </button>
    );
  }

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: '2px solid var(--line)',
        background: 'var(--surface)',
        overflow: 'hidden',
        flexShrink: 0,
        ...ringStyle,
      }}
    >
      <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden' }}>{content}</div>
    </div>
  );
}

export function AvatarPhotoSheet({
  open,
  onClose,
  hasCurrentPhoto,
  onUpdated,
}: {
  open: boolean;
  onClose: () => void;
  hasCurrentPhoto: boolean;
  onUpdated: (avatarUrl: string | null, avatarSmallUrl: string | null) => void;
}) {
  const { tr } = useLocale();
  const { user, setSession } = useAuth();
  const { addToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [step, setStep] = useState<SheetStep>('menu');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 320, h: 320 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const dragRef = useRef<{ active: boolean; x: number; y: number; ox: number; oy: number }>({
    active: false,
    x: 0,
    y: 0,
    ox: 0,
    oy: 0,
  });

  useEffect(() => {
    if (!open) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setStep('menu');
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setBusy(false);
      setProgress(0);
    }
  }, [open, previewUrl]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type) || file.size <= 0 || file.size > MAX_BYTES) {
      addToast('error', tr('profileV2.invalidFileType'));
      return;
    }
    const url = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setImgSize({ w: probe.naturalWidth || 320, h: probe.naturalHeight || 320 });
      setPreviewUrl(url);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setStep('crop');
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      addToast('error', tr('profileV2.invalidFileType'));
    };
    probe.src = url;
  };

  const baseScale = Math.max(CROP_DIAMETER / imgSize.w, CROP_DIAMETER / imgSize.h);
  const effectiveScale = baseScale * zoom;

  const clampOffset = (x: number, y: number, nextZoom = zoom) => {
    const sc = baseScale * nextZoom;
    const maxX = Math.max(0, (imgSize.w * sc - CROP_DIAMETER) / 2);
    const maxY = Math.max(0, (imgSize.h * sc - CROP_DIAMETER) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setOffset(clampOffset(dragRef.current.ox + dx, dragRef.current.oy + dy));
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const syncAuthAvatar = (avatarUrl: string | null, avatarSmallUrl: string | null) => {
    if (user) setSession({ ...user, avatarUrl, avatarSmallUrl });
    onUpdated(avatarUrl, avatarSmallUrl);
  };

  const handleUploadCrop = async () => {
    if (!imgRef.current) return;
    setBusy(true);
    setProgress(5);
    try {
      const out = 320;
      const canvas = document.createElement('canvas');
      canvas.width = out;
      canvas.height = out;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('UPLOAD_FAILED');
      const ratio = out / CROP_DIAMETER;
      const drawW = imgSize.w * effectiveScale * ratio;
      const drawH = imgSize.h * effectiveScale * ratio;
      const drawX = out / 2 + offset.x * ratio - drawW / 2;
      const drawY = out / 2 + offset.y * ratio - drawH / 2;
      ctx.drawImage(imgRef.current, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('UPLOAD_FAILED'))),
          'image/webp',
          0.92,
        );
      });
      const res = await socialApi.uploadAvatar(blob, setProgress);
      syncAuthAvatar(res.avatarUrl, res.avatarSmallUrl);
      addToast('success', tr('profileV2.photoUpdated'));
      onClose();
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setBusy(true);
    try {
      await socialApi.removeAvatar();
      syncAuthAvatar(null, null);
      addToast('success', tr('profileV2.photoRemoved'));
      onClose();
    } catch (error) {
      addToast('error', formatApiError(error));
    } finally {
      setBusy(false);
    }
  };

  const title =
    step === 'crop'
      ? tr('profileV2.cropTitle')
      : step === 'confirmRemove'
        ? tr('profileV2.removeConfirmTitle')
        : tr('profileV2.photoSheetTitle');

  return (
    <Modal open={open} onClose={busy ? () => undefined : onClose} title={title} size="sm">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        hidden
        onChange={handleFileChange}
        aria-label={tr('profileV2.uploadPhoto')}
      />

      {step === 'menu' && (
        <div className={styles.sheetList}>
          <button
            type="button"
            className={`${styles.sheetBtn} ${styles.sheetPrimary}`}
            onClick={() => fileRef.current?.click()}
          >
            {tr('profileV2.uploadPhoto')}
          </button>
          {hasCurrentPhoto && (
            <button
              type="button"
              className={`${styles.sheetBtn} ${styles.sheetDanger}`}
              onClick={() => setStep('confirmRemove')}
            >
              {tr('profileV2.removeCurrentPhoto')}
            </button>
          )}
          <button type="button" className={styles.sheetBtn} onClick={onClose}>
            {tr('profileV2.cancel')}
          </button>
        </div>
      )}

      {step === 'crop' && previewUrl && (
        <div className={styles.cropWrap}>
          <div
            className={styles.cropStage}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <img
              ref={imgRef}
              src={previewUrl}
              alt=""
              className={styles.cropImg}
              style={{
                width: imgSize.w,
                height: imgSize.h,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${effectiveScale})`,
              }}
            />
            <div className={styles.cropMask} />
          </div>

          <label className={styles.zoomRow}>
            <span>{tr('profileV2.zoomLabel')}</span>
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              className={styles.zoomSlider}
              onChange={(e) => {
                const nextZoom = Number(e.target.value);
                setZoom(nextZoom);
                setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
              }}
            />
          </label>

          {busy && (
            <div className={styles.progressTrack} aria-label="Upload progress">
              <div className={styles.progressFill} style={{ width: `${progress}%` }} />
            </div>
          )}

          <div className={styles.cropActions}>
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setStep('menu')}>
              {tr('profileV2.cancel')}
            </Button>
            <Button type="button" size="sm" loading={busy} onClick={() => void handleUploadCrop()}>
              {busy ? tr('profileV2.savingPhoto') : tr('profileV2.savePhoto')}
            </Button>
          </div>
        </div>
      )}

      {step === 'confirmRemove' && (
        <div>
          <p className={styles.confirmText}>{tr('profileV2.removeCurrentPhoto')}</p>
          <div className={styles.cropActions}>
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setStep('menu')}>
              {tr('profileV2.cancel')}
            </Button>
            <Button type="button" variant="danger" size="sm" loading={busy} onClick={() => void handleRemove()}>
              {tr('profileV2.removeConfirmAction')}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
