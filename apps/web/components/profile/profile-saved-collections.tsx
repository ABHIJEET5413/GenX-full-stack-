'use client';

import { useEffect, useState } from 'react';
import { Button, Modal, useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import { socialApi } from '../../lib/social-api';
import type { CollectionRecord } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import s from './profile-ext.module.css';

interface ProfileSavedCollectionsProps {
  activeCollectionId: string | null;
  onSelectCollection: (collectionId: string | null) => void;
}

export function ProfileSavedCollections({
  activeCollectionId,
  onSelectCollection,
}: ProfileSavedCollectionsProps) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    void socialApi
      .listCollections(undefined, 25)
      .then((res) => {
        if (active) setCollections(res.items);
      })
      .catch(() => {
        if (active) setCollections([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const created = await socialApi.createCollection(trimmed, true);
      setCollections((prev) => [created, ...prev]);
      setName('');
      setNewOpen(false);
      onSelectCollection(created.id);
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className={s.collectionsBar} role="tablist" aria-label={tr('profileV2.collectionsLabel')}>
        <button
          type="button"
          role="tab"
          aria-selected={activeCollectionId === null}
          className={`${s.collectionPill} ${activeCollectionId === null ? s.collectionPillActive : ''}`}
          onClick={() => onSelectCollection(null)}
        >
          {tr('profileV2.allSavedPosts')}
        </button>
        {collections.map((col) => (
          <button
            key={col.id}
            type="button"
            role="tab"
            aria-selected={activeCollectionId === col.id}
            className={`${s.collectionPill} ${activeCollectionId === col.id ? s.collectionPillActive : ''}`}
            onClick={() => onSelectCollection(col.id)}
          >
            {col.name}
          </button>
        ))}
        <button type="button" className={s.collectionPill} onClick={() => setNewOpen(true)}>
          {tr('profileV2.newCollectionBtn')}
        </button>
      </div>

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={tr('profileV2.collectionsLabel')}
        size="sm"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button type="button" variant="ghost" onClick={() => setNewOpen(false)}>
              {tr('profileV2.cancel')}
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={creating}
              disabled={creating || !name.trim()}
              onClick={() => void handleCreate()}
            >
              {tr('feed.createCollection')}
            </Button>
          </div>
        }
      >
        <input
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          placeholder={tr('feed.collectionNamePlaceholder')}
          aria-label={tr('feed.collectionNamePlaceholder')}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 10,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
            color: 'var(--ink)',
            font: 'inherit',
          }}
        />
      </Modal>
    </>
  );
}
