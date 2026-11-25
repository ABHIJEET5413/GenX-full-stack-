'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi } from '../../lib/social-api';
import styles from '../play/play.module.css';

export default function PrivacyCenterPage() {
  const { addToast } = useToast();
  const [ageYears, setAgeYears] = useState(21);
  const [privateAccount, setPrivateAccount] = useState(false);
  const [allowStrangerDms, setAllowStrangerDms] = useState(true);
  const [isTeen, setIsTeen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void socialApi.privacySettings()
      .then((s) => {
        setAgeYears(s.ageYears);
        setPrivateAccount(s.privateAccount);
        setAllowStrangerDms(s.allowStrangerDms);
        setIsTeen(s.isTeen);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const savePrivacy = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const updated = await socialApi.updatePrivacySettings({ ageYears, privateAccount, allowStrangerDms });
      setPrivateAccount(updated.privateAccount);
      setAllowStrangerDms(updated.allowStrangerDms);
      setIsTeen(updated.isTeen);
      addToast('success', updated.isTeen ? 'Teen-safe defaults enforced automatically.' : 'Privacy settings saved.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const triggerExport = async () => {
    try {
      const job = await socialApi.requestDataExport();
      addToast('success', `Data export started (${job.status}).`);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const triggerDeletion = async () => {
    try {
      const job = await socialApi.requestAccountDeletion();
      addToast('warning', `Deletion scheduled (${job.status}).`);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <h1>Privacy Center & Data Rights</h1>
        <p>Age-gate enforcement, automatic teen safety defaults (&lt;18), GDPR/CCPA data export, and deletion saga.</p>

        {loading ? <Spinner size="md" /> : (
          <Card variant="glass" padding={16}>
            <form onSubmit={savePrivacy} className={styles.stack}>
              <div className={styles.row}>
                <label>Age <input className={styles.input} type="number" min={13} max={120} value={ageYears} onChange={(e) => setAgeYears(Number(e.target.value))} /></label>
                {isTeen && <Badge>Teen Safe Defaults Active</Badge>}
              </div>
              <label className={styles.row}>
                <input type="checkbox" checked={privateAccount} onChange={(e) => setPrivateAccount(e.target.checked)} />
                <span>Private Account</span>
              </label>
              <label className={styles.row}>
                <input type="checkbox" checked={allowStrangerDms} onChange={(e) => setAllowStrangerDms(e.target.checked)} />
                <span>Allow Message Requests from Non-Followers</span>
              </label>
              <Button type="submit">Save Privacy Settings</Button>
            </form>
          </Card>
        )}

        <Card variant="flat" padding={16}>
          <h2>Data Rights & Account Deletion</h2>
          <div className={styles.row}>
            <Button variant="secondary" onClick={() => void triggerExport()}>Request Data Export</Button>
            <Button variant="ghost" onClick={() => void triggerDeletion()}>Request Account Deletion</Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
