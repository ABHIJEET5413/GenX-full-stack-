'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, Button, Modal, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from './app-providers';
import { PostComposer } from './post-composer';
import styles from './upload-modal.module.css';

export interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: 'POST' | 'REEL' | null;
}

export function UploadModal({ open, onClose, initialMode = null }: UploadModalProps) {
  const { user } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [step, setStep] = useState<'POST' | 'REEL' | null>(initialMode);
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  useEffect(() => {
    if (open) {
      setStep(initialMode);
    } else {
      setStep(null);
    }
  }, [open, initialMode]);

  const title = step === 'POST'
    ? tr('upload.postTitle')
    : step === 'REEL'
      ? tr('upload.reelTitle')
      : tr('upload.title');

  const handlePublished = ({ kind, scheduled }: { kind: 'POST' | 'REEL'; scheduled: boolean }) => {
    addToast(
      'success',
      scheduled
        ? tr('upload.scheduledSuccess')
        : kind === 'POST'
          ? tr('upload.postedSuccess')
          : tr('upload.reelSuccess'),
    );
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={title} size="md" variant="sheet">
      {isAnonymous ? (
        <div className={styles.lockedBox}>
          <p style={{ margin: 0 }}>{tr('guest.lockedPrompt')}</p>
          <Link href="/complete-account" className={styles.lockedLink} onClick={onClose}>
            {tr('guest.completeButton')} →
          </Link>
        </div>
      ) : step === null ? (
        <div>
          <p className={styles.stepPrompt}>{tr('upload.chooseType')}</p>
          <div className={styles.choiceGrid}>
            <button type="button" className={styles.choiceCard} onClick={() => setStep('POST')}>
              <span className={styles.choiceIcon} aria-hidden="true">⊞</span>
              <span className={styles.choiceTitle}>{tr('upload.postTitle')}</span>
              <span className={styles.choiceDesc}>{tr('upload.postDesc')}</span>
            </button>
            <button type="button" className={styles.choiceCard} onClick={() => setStep('REEL')}>
              <span className={styles.choiceIcon} aria-hidden="true">▶</span>
              <span className={styles.choiceTitle}>{tr('upload.reelTitle')}</span>
              <span className={styles.choiceDesc}>{tr('upload.reelDesc')}</span>
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className={styles.stepBar}>
            <Button type="button" size="sm" variant="ghost" onClick={() => setStep(null)}>
              ← {tr('upload.back')}
            </Button>
            <Badge variant="accent">{step === 'POST' ? tr('upload.postTitle') : tr('upload.reelTitle')}</Badge>
          </div>
          <PostComposer mode={step} onPublished={handlePublished} />
        </div>
      )}
    </Modal>
  );
}
