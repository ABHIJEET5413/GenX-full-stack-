'use client';

import { useState } from 'react';
import { Button, Modal } from '@genx/ui-kit';
import { useLocale } from './app-providers';
import type { UploadMode } from './upload/upload-pipeline';
import { UploadStudio } from './upload/upload-studio';

export interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: UploadMode | null;
}

export function UploadModal({ open, onClose, initialMode = null }: UploadModalProps) {
  const { tr } = useLocale();
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const attemptClose = () => {
    if (dirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={attemptClose}
        size="lg"
        title={tr('upload.title')}
      >
        <UploadStudio
          initialMode={initialMode}
          onDirtyChange={setDirty}
          onClose={() => {
            setDirty(false);
            setConfirmDiscard(false);
            onClose();
          }}
        />
      </Modal>

      <Modal
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        size="sm"
        title={tr('upload.discardTitle')}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button type="button" variant="ghost" onClick={() => setConfirmDiscard(false)}>
              {tr('upload.keepEditing')}
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                setConfirmDiscard(false);
                setDirty(false);
                onClose();
              }}
            >
              {tr('upload.discardConfirm')}
            </Button>
          </div>
        }
      >
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
          {tr('upload.discardDesc')}
        </p>
      </Modal>
    </>
  );
}
