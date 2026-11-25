'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type CommunityRecord } from '../../lib/social-api';
import styles from '../play/play.module.css';

export default function CommunitiesPage() {
  const { addToast } = useToast();
  const [communities, setCommunities] = useState<CommunityRecord[]>([]);
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [topics, setTopics] = useState('design, systems');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await socialApi.listCommunities(undefined, 20);
      setCommunities(res.items);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const created = await socialApi.createCommunity({
        slug: slug.trim().toLowerCase(),
        name: name.trim(),
        description: '',
        topics: topics.split(',').map((s) => s.trim()).filter(Boolean),
        rules: ['Be respectful'],
      });
      setCommunities((prev) => [created, ...prev]);
      setSlug('');
      setName('');
      addToast('success', 'Community created.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const join = async (id: string) => {
    try {
      await socialApi.joinCommunity(id);
      addToast('success', 'Joined community.');
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <h1>Communities & Creator Pages</h1>
        <p>Topic-driven groups with hierarchical roles, rules, and moderation audit queues.</p>

        <Card variant="glass" padding={16}>
          <form onSubmit={create} className={styles.row}>
            <input className={styles.input} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug (e.g. genx-devs)" required />
            <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Community name" required />
            <input className={styles.input} value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="Topics" />
            <Button type="submit">Create Community</Button>
          </form>
        </Card>

        {error && <p className={styles.error} role="alert">{error}</p>}
        {loading ? <Spinner size="md" /> : (
          <div className={styles.gameGrid}>
            {communities.length === 0 ? <p>No communities yet.</p> : communities.map((c) => (
              <Card key={c.id} variant="flat" padding={16}>
                <div className={styles.headerRow}>
                  <strong>{c.name}</strong>
                  <Badge>{c.memberCount} members</Badge>
                </div>
                <p>/{c.slug} · {c.topics.join(', ')}</p>
                <Button size="sm" onClick={() => void join(c.id)}>Join Group</Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
