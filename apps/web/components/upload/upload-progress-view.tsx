'use client';

import Link from 'next/link';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { Button, Spinner } from '@genx/ui-kit';
import { useLocale } from '../app-providers';
import type { UploadMode } from './upload-pipeline';
import s from './upload-studio.module.css';

export type UploadItemProgress = {
  id: string;
  label: string;
  percent: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
};

interface UploadProgressViewProps {
  mode: UploadMode;
  done: boolean;
  publishedId: string | null;
  scheduled: boolean;
  items: UploadItemProgress[];
  globalError: string;
  onRetryItem: (itemId: string) => void;
  onCreateAnother: () => void;
  onClose?: () => void;
}

export function UploadProgressView({
  mode,
  done,
  publishedId,
  scheduled,
  items,
  globalError,
  onRetryItem,
  onCreateAnother,
  onClose,
}: UploadProgressViewProps) {
  const { tr } = useLocale();

  if (done) {
    const viewHref =
      publishedId && mode === 'STORY'
        ? `/stories/${encodeURIComponent(publishedId)}`
        : publishedId
          ? `/p/${encodeURIComponent(publishedId)}`
          : null;
    const heading = scheduled
      ? tr('upload.scheduledSuccess')
      : mode === 'REEL'
        ? tr('upload.reelSuccess')
        : mode === 'STORY'
          ? tr('upload.storySuccess')
          : tr('upload.postedSuccess');

    return (
      <div className={s.successCard} data-testid="upload-success-card">
        <CheckCircle2 size={46} style={{ color: 'var(--accent)' }} />
        <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{heading}</h3>
        <div className={s.dropActions}>
          {viewHref && (
            <Link href={viewHref} onClick={() => onClose?.()}>
              <Button type="button" variant="primary">
                {mode === 'STORY' ? tr('upload.viewSharedStory') : tr('upload.viewSharedPost')}
              </Button>
            </Link>
          )}
          <Button type="button" variant="secondary" onClick={onCreateAnother}>
            Create another
          </Button>
          {onClose && (
            <Button type="button" variant="ghost" onClick={onClose}>
              {tr('upload.close')}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={s.studioWrap}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {items.some((it) => it.status === 'uploading') && <Spinner size="sm" />}
        <strong>
          {items.some((it) => it.status === 'error')
            ? tr('upload.uploadFailedTitle')
            : tr('upload.uploadingTitle')}
        </strong>
      </div>
      <div className={s.progressList}>
        {items.map((item) => (
          <div key={item.id} className={s.progressRow}>
            <div className={s.progressTop}>
              <span>{item.label}</span>
              <span className={s.sliderValue}>
                {item.status === 'error' ? 'Failed' : `${item.percent}%`}
              </span>
            </div>
            <div className={s.progressTrack}>
              <div className={s.progressFill} style={{ width: `${item.percent}%` }} />
            </div>
            {item.status === 'error' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={s.errorMsg}>{item.error || 'Upload error'}</span>
                <Button type="button" size="sm" variant="secondary" onClick={() => onRetryItem(item.id)}>
                  <RotateCcw size={13} style={{ marginRight: 4 }} />
                  {tr('upload.retryUpload')}
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
      {globalError && <p className={s.errorMsg}>{globalError}</p>}
    </div>
  );
}
