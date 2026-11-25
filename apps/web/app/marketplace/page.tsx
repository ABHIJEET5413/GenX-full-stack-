'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type MarketplaceListingRecord } from '../../lib/social-api';
import styles from '../play/play.module.css';

export default function MarketplacePage() {
  const { addToast } = useToast();
  const [listings, setListings] = useState<MarketplaceListingRecord[]>([]);
  const [title, setTitle] = useState('');
  const [priceCents, setPriceCents] = useState(2500);
  const [location, setLocation] = useState('Remote / Local');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await socialApi.listListings(undefined, 20);
      setListings(res.items);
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
      const created = await socialApi.createListing({
        title: title.trim(),
        priceCents,
        currency: 'USD',
        location: location.trim(),
      });
      setListings((prev) => [created, ...prev]);
      setTitle('');
      addToast('success', 'Marketplace listing posted.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <h1>Marketplace-Lite</h1>
        <p>Feature-flagged community marketplace (`ENABLE_MARKETPLACE_LITE`).</p>

        <Card variant="glass" padding={16}>
          <form onSubmit={create} className={styles.row}>
            <input className={styles.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Item title" required />
            <input className={styles.input} type="number" min={0} value={priceCents} onChange={(e) => setPriceCents(Number(e.target.value))} aria-label="Price in cents" />
            <input className={styles.input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" required />
            <Button type="submit">Post Listing</Button>
          </form>
        </Card>

        {error && <p className={styles.error} role="alert">{error}</p>}
        {loading ? <Spinner size="md" /> : (
          <div className={styles.gameGrid}>
            {listings.length === 0 ? <p>No listings available yet.</p> : listings.map((item) => (
              <Card key={item.id} variant="flat" padding={16}>
                <div className={styles.headerRow}>
                  <strong>{item.title}</strong>
                  <Badge>${(item.priceCents / 100).toFixed(2)} {item.currency}</Badge>
                </div>
                <p>{item.location} · {item.status}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
