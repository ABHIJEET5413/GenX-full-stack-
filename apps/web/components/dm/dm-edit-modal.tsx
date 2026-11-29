'use client';

import { useEffect, useState } from 'react';
import { Button, Modal } from '@genx/ui-kit';
import type { DmMessageView } from '../../lib/dm-types';
import { useLocale } from '../app-providers';
import s from './dm-sub.module.css';

interface DmEditModalProps {
  message: DmMessageView | null;
  onClose: () => void;
  onSave: (messageId: string, body: string) => Promise<void>;
}

export function DmEditModal({ message, onClose, onSave }: DmEditModalProps) {
  const { tr } = useLocale();
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(message?.text ?? message?.body ?? '');
  }, [message]);

  const handleSave = async () => {
    if (!message || !draft.trim() || saving) return;
    setSaving(true);
    try {
      await onSave(message.id, draft.trim());
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={Boolean(message)}
      onClose={onClose}
      title={tr('messages.editMessageTitle')}
      size="sm"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose}>
            {tr('feed.cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            loading={saving}
            disabled={!draft.trim()}
            onClick={() => void handleSave()}
          >
            {tr('messages.saveEdit')}
          </Button>
        </>
      }
    >
      <textarea
        className={s.editTextarea}
        aria-label={tr('messages.editMessageTitle')}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
    </Modal>
  );
}
