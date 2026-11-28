'use client';

import { useState } from 'react';
import { Button, Modal, useToast } from '@genx/ui-kit';
import type { DmReportReason } from '../lib/dm-types';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';

export function DmReportModal({
  open,
  targetUserId,
  conversationId,
  onClose,
}: {
  open: boolean;
  targetUserId: string;
  conversationId?: string;
  onClose: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [reason, setReason] = useState<DmReportReason>('SPAM');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reasons: Array<{ value: DmReportReason; label: string }> = [
    { value: 'SPAM', label: tr('messages.reportSpam') },
    { value: 'FAKE_ACCOUNT', label: tr('messages.reportFake') },
    { value: 'HARASSMENT', label: tr('messages.reportHarassment') },
    { value: 'OTHER', label: tr('messages.reportOther') },
  ];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await socialApi.dmReportUser({
        targetUserId,
        ...(conversationId ? { conversationId } : {}),
        reason,
        ...(details.trim() ? { details: details.trim() } : {}),
      });
      addToast('success', tr('messages.reportSubmitted'));
      setDetails('');
      onClose();
    } catch {
      addToast('error', 'Could not submit report right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tr('messages.reportModalTitle')}
      size="sm"
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="button" disabled={submitting} onClick={() => void handleSubmit()}>
            {tr('safety.report')}
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {reasons.map((item) => (
          <label
            key={item.value}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              cursor: 'pointer',
            }}
          >
            <input
              type="radio"
              name="dm-report-reason"
              checked={reason === item.value}
              onChange={() => setReason(item.value)}
            />
            <span>{item.label}</span>
          </label>
        ))}

        <textarea
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={tr('messages.reportDetailsPlaceholder')}
          style={{
            width: '100%',
            padding: 10,
            borderRadius: 10,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
            color: 'var(--ink)',
            resize: 'vertical',
          }}
        />
      </div>
    </Modal>
  );
}
