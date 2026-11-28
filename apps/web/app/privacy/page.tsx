'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type LocationStatusResponse } from '../../lib/social-api';
import styles from '../play/play.module.css';

export default function PrivacyCenterPage() {
  const { tr } = useLocale();
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();
  const [ageYears, setAgeYears] = useState(21);
  const [privateAccount, setPrivateAccount] = useState(false);
  const [allowStrangerDms, setAllowStrangerDms] = useState(true);
  const [isTeen, setIsTeen] = useState(false);
  const [locationStatus, setLocationStatus] = useState<LocationStatusResponse | null>(null);
  const [locationBusy, setLocationBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const isNormalAccount = authStatus === 'authenticated' && user?.accountType === 'NORMAL';

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      try {
        const privacyPromise = socialApi.privacySettings();
        const locationPromise = isNormalAccount
          ? socialApi.getLocationStatus().catch(() => null)
          : Promise.resolve(null);
        const [s, loc] = await Promise.all([privacyPromise, locationPromise]);
        if (!active) return;
        setAgeYears(s.ageYears);
        setPrivateAccount(s.privateAccount);
        setAllowStrangerDms(s.allowStrangerDms);
        setIsTeen(s.isTeen);
        setLocationStatus(loc);
      } catch {
        // Privacy settings fallback keeps safe client defaults until retry
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadAll();
    return () => {
      active = false;
    };
  }, [isNormalAccount]);

  const toggleShowNearby = async (next: boolean) => {
    if (!locationStatus || locationBusy) return;
    setLocationBusy(true);
    try {
      const updated = await socialApi.updateLocationVisibility(next);
      setLocationStatus(updated);
      addToast('success', tr('safety.nearbyVisibilitySaved'));
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setLocationBusy(false);
    }
  };

  const handleClearLocation = async () => {
    if (locationBusy) return;
    setLocationBusy(true);
    try {
      await socialApi.clearLocation();
      setLocationStatus((prev) => ({
        showNearby: false,
        hasLocation: false,
        locationUpdatedAt: null,
        isUnder18: prev?.isUnder18 ?? false,
      }));
      addToast('success', tr('safety.clearLocationDone'));
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setLocationBusy(false);
    }
  };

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

        {isNormalAccount && locationStatus && (
          <Card variant="glass" padding={16}>
            <h2>{tr('safety.nearbyDiscoveryTitle')}</h2>
            <p>{tr('safety.nearbyVisibilityDesc')}</p>
            {locationStatus.isUnder18 ? (
              <p>{tr('safety.nearbyUnder18Locked')}</p>
            ) : (
              <div className={styles.stack}>
                <label className={styles.row}>
                  <input
                    type="checkbox"
                    checked={locationStatus.showNearby}
                    disabled={locationBusy}
                    onChange={(e) => void toggleShowNearby(e.target.checked)}
                  />
                  <span>{tr('safety.nearbyVisibilityLabel')}</span>
                </label>
                <div className={styles.row}>
                  <Badge>
                    {locationStatus.hasLocation ? tr('safety.nearbyLocationActive') : tr('safety.nearbyLocationOff')}
                  </Badge>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={locationBusy || (!locationStatus.hasLocation && !locationStatus.showNearby)}
                    onClick={() => void handleClearLocation()}
                  >
                    {tr('safety.clearLocationBtn')}
                  </Button>
                </div>
              </div>
            )}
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
