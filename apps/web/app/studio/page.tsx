'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import {
  socialApi,
  type CreatorInsightsRecord,
  type RankedRecommendationRecord,
} from '../../lib/social-api';
import styles from '../play/play.module.css';

export default function CreatorStudioPage() {
  const { addToast } = useToast();
  const [insights, setInsights] = useState<CreatorInsightsRecord | null>(null);
  const [recs, setRecs] = useState<RankedRecommendationRecord[]>([]);
  const [headline, setHeadline] = useState('');
  const [linkLabel, setLinkLabel] = useState('Portfolio');
  const [linkUrl, setLinkUrl] = useState('https://genx.example');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [ins, recPage] = await Promise.all([
        socialApi.creatorInsights(),
        socialApi.recommendations('EXPLORE', 'feed_rank_v1', undefined, 10),
      ]);
      setInsights(ins);
      setRecs(recPage.items);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const saveBio = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await socialApi.upsertCreatorBio(headline.trim(), linkUrl.trim() ? [{ label: linkLabel.trim() || 'Link', url: linkUrl.trim() }] : []);
      addToast('success', 'Link-in-bio updated.');
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <h1>Creator Studio & Recommendations</h1>
        <p>Link-in-bio builder, creator insights, explainable experiment-backed ranking, and test-mode monetization.</p>

        {error && <p className={styles.error} role="alert">{error}</p>}

        {loading ? <Spinner size="md" /> : (
          <div className={styles.gameGrid}>
            <Card variant="glass" padding={16}>
              <h2>Creator Insights</h2>
              {insights ? (
                <div className={styles.stack}>
                  <div>Subscribers: <strong>{insights.subscribersCount}</strong></div>
                  <div>Tips Received: <strong>{insights.tipsCount} (${(insights.totalTipsCents / 100).toFixed(2)})</strong></div>
                  <div>Bio Links: <strong>{insights.bioLinksCount}</strong></div>
                </div>
              ) : <p>Sign in to view insights.</p>}
            </Card>

            <Card variant="flat" padding={16}>
              <h2>Link-in-Bio</h2>
              <form onSubmit={saveBio} className={styles.stack}>
                <input className={styles.input} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Bio headline" />
                <input className={styles.input} value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} placeholder="Link label" />
                <input className={styles.input} value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." />
                <Button type="submit">Save Bio Links</Button>
              </form>
            </Card>
          </div>
        )}

        <Card variant="flat" padding={16}>
          <h2>Explainable Ranking Preview</h2>
          <div className={styles.stack}>
            {recs.length === 0 ? <p>No recommendations loaded.</p> : recs.map((r) => (
              <div key={r.id} className={styles.headerRow}>
                <div>
                  <strong>{r.title}</strong> · Score {r.score}
                  <p>Reasons: {r.reasons.join(', ')}</p>
                </div>
                <Badge>{r.variant}{r.fallbackUsed ? ' (fallback)' : ''}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
