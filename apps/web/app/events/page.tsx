'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type CommunityEventRecord } from '../../lib/social-api';
import styles from '../play/play.module.css';

export default function EventsPage() {
  const { addToast } = useToast();
  const [events, setEvents] = useState<CommunityEventRecord[]>([]);
  const [title, setTitle] = useState('');
  const [startsAtIso, setStartsAtIso] = useState('2026-12-01T18:00:00Z');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [location, setLocation] = useState('Virtual Stage');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await socialApi.listEvents(undefined, 20);
      setEvents(res.items);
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
      const created = await socialApi.createEvent({
        title: title.trim(),
        startsAtIso,
        timezone: timezone.trim(),
        location: location.trim(),
      });
      setEvents((prev) => [created, ...prev]);
      setTitle('');
      addToast('success', 'Event scheduled with IANA timezone & reminder.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const rsvp = async (eventId: string, status: 'GOING' | 'MAYBE' | 'NOT_GOING') => {
    try {
      await socialApi.rsvpEvent(eventId, status);
      addToast('success', `RSVP saved: ${status}`);
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <h1>Events & Calendar RSVPs</h1>
        <p>Calendar-safe IANA timezone scheduling, idempotent RSVPs, and automatic 30m reminder windows.</p>

        <Card variant="glass" padding={16}>
          <form onSubmit={create} className={styles.row}>
            <input className={styles.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event title" required />
            <input className={styles.input} value={startsAtIso} onChange={(e) => setStartsAtIso(e.target.value)} placeholder="ISO timestamp (e.g. 2026-12-01T18:00:00Z)" required />
            <input className={styles.input} value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="IANA Timezone" required />
            <input className={styles.input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" required />
            <Button type="submit">Create Event</Button>
          </form>
        </Card>

        {error && <p className={styles.error} role="alert">{error}</p>}
        {loading ? <Spinner size="md" /> : (
          <div className={styles.stack}>
            {events.length === 0 ? <p>No upcoming events yet.</p> : events.map((ev) => (
              <Card key={ev.id} variant="flat" padding={16}>
                <div className={styles.headerRow}>
                  <div>
                    <strong>{ev.title}</strong> · {ev.location}
                    <p>{ev.localDisplay} ({ev.timezone})</p>
                  </div>
                  <div className={styles.row}>
                    <Badge>{ev.goingCount} going</Badge>
                    <Button size="sm" onClick={() => void rsvp(ev.id, 'GOING')}>Going</Button>
                    <Button size="sm" variant="secondary" onClick={() => void rsvp(ev.id, 'MAYBE')}>Maybe</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
