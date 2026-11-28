'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Avatar, Button, Modal, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from './app-providers';
import { formatApiError } from '../lib/error-messages';
import { socialApi, type NearbyUserItem } from '../lib/social-api';
import styles from './explore-nearby.module.css';

type NearbyStage =
  | 'idle'
  | 'guest'
  | 'under18'
  | 'prompt'
  | 'hidden'
  | 'locating'
  | 'denied'
  | 'error'
  | 'ready';

type FollowState = 'NONE' | 'FOLLOWING' | 'PENDING';

const checkGeoPermission = async (): Promise<PermissionState | null> => {
  if (typeof navigator === 'undefined' || !('permissions' in navigator)) return null;
  try {
    const res = await navigator.permissions.query({ name: 'geolocation' });
    return res.state;
  } catch {
    return null;
  }
};

export function ExploreNearbyPanel() {
  const { tr } = useLocale();
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();

  const [stage, setStage] = useState<NearbyStage>('idle');
  const [items, setItems] = useState<NearbyUserItem[]>([]);
  const [followStates, setFollowStates] = useState<Record<string, FollowState>>({});
  const [pendingFollowId, setPendingFollowId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadNearby = useCallback(async () => {
    try {
      const res = await socialApi.exploreNearby(30);
      if (res.under18) {
        setItems([]);
        setStage('under18');
        return;
      }
      if (!res.showNearby && res.hasLocation) {
        setItems([]);
        setStage('hidden');
        return;
      }
      if (!res.hasLocation) {
        setItems([]);
        setStage('prompt');
        return;
      }
      setItems(res.items);
      setFollowStates({});
      setStage('ready');
    } catch (error) {
      setErrorMessage(formatApiError(error) || tr('explore.nearbyErrorLoad'));
      setStage('error');
    }
  }, [tr]);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !user) return;
    if (user.accountType === 'ANONYMOUS') {
      setStage('guest');
      return;
    }
    if (user.isTeen) {
      setStage('under18');
      return;
    }

    let cancelled = false;
    const init = async () => {
      try {
        const [status, perm] = await Promise.all([
          socialApi.getLocationStatus(),
          checkGeoPermission(),
        ]);
        if (cancelled) return;
        if (status.isUnder18) {
          setStage('under18');
          return;
        }
        if (status.hasLocation && status.showNearby) {
          await loadNearby();
          return;
        }
        if (status.hasLocation && !status.showNearby) {
          setStage('hidden');
          return;
        }
        if (perm === 'denied') {
          setStage('denied');
          return;
        }
        setStage('prompt');
      } catch {
        if (!cancelled) setStage('prompt');
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [authStatus, user, loadNearby]);

  const requestLocation = () => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setErrorMessage(tr('explore.nearbyErrorLoad'));
      setStage('error');
      return;
    }
    setStage('locating');
    setErrorMessage('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await socialApi.updateLocation(pos.coords.latitude, pos.coords.longitude);
          await loadNearby();
        } catch (error) {
          setErrorMessage(formatApiError(error) || tr('explore.nearbyErrorLoad'));
          setStage('error');
        }
      },
      (geoError) => {
        if (geoError.code === 1) {
          setStage('denied');
        } else {
          setErrorMessage(tr('explore.nearbyErrorLoad'));
          setStage('error');
        }
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const toggleFollow = async (target: NearbyUserItem) => {
    const current: FollowState = followStates[target.id] ?? (target.isFollowing ? 'FOLLOWING' : 'NONE');
    const nextOptimistic: FollowState = current === 'NONE' ? 'FOLLOWING' : 'NONE';
    setPendingFollowId(target.id);
    setFollowStates((prev) => ({ ...prev, [target.id]: nextOptimistic }));
    try {
      if (current === 'NONE') {
        const res = await socialApi.follow(target.id);
        setFollowStates((prev) => ({ ...prev, [target.id]: res.status }));
      } else {
        await socialApi.unfollow(target.id);
        setFollowStates((prev) => ({ ...prev, [target.id]: 'NONE' }));
      }
    } catch (error) {
      setFollowStates((prev) => ({ ...prev, [target.id]: current }));
      addToast('error', formatApiError(error));
    } finally {
      setPendingFollowId(null);
    }
  };

  if (authStatus !== 'authenticated' || stage === 'idle' || stage === 'under18') {
    return null;
  }

  const renderPersonRow = (person: NearbyUserItem) => {
    const state: FollowState = followStates[person.id] ?? (person.isFollowing ? 'FOLLOWING' : 'NONE');
    const distText =
      person.distanceLabel === 'Within 5 km' ? tr('explore.nearbyWithin5') : tr('explore.nearbyWithin25');
    const mutualText =
      person.mutualCount === 1
        ? tr('explore.nearbyMutualsSingle', { count: 1 })
        : tr('explore.nearbyMutualsPlural', { count: person.mutualCount });
    const metaText = person.mutualCount > 0 ? `${mutualText} · ${distText}` : distText;
    const btnLabel =
      state === 'FOLLOWING'
        ? tr('explore.nearbyFollowing')
        : state === 'PENDING'
          ? tr('explore.nearbyRequested')
          : tr('explore.nearbyFollow');

    return (
      <div key={person.id} className={styles.personRow}>
        <Link href={`/u/${person.id}`} className={styles.personMain}>
          <Avatar size="md" name={person.name} {...(person.avatarUrl ? { src: person.avatarUrl } : {})} />
          <div className={styles.personText}>
            <span className={styles.personName}>{person.name}</span>
            <span className={styles.personHandle}>@{person.username}</span>
            <span className={styles.personMeta}>{metaText}</span>
          </div>
        </Link>
        <div className={styles.actionBtn}>
          <Button
            size="sm"
            variant={state === 'NONE' ? 'primary' : 'secondary'}
            disabled={pendingFollowId === person.id}
            onClick={() => void toggleFollow(person)}
          >
            {btnLabel}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <section className={styles.card} aria-label={tr('explore.nearbyHeading')}>
      <div className={styles.headerRow}>
        <h2 className={styles.heading}>{tr('explore.nearbyHeading')}</h2>
        {stage === 'ready' && items.length > 6 && (
          <Button size="sm" variant="ghost" onClick={() => setModalOpen(true)}>
            {tr('explore.nearbySeeAll')}
          </Button>
        )}
      </div>

      {stage === 'guest' && (
        <div className={styles.stateBox}>
          <p className={styles.muted}>{tr('explore.nearbyGuestPrompt')}</p>
          <Link href="/complete-account" className={styles.ctaLink}>
            {tr('explore.nearbyGuestCta')}
          </Link>
        </div>
      )}

      {stage === 'prompt' && (
        <div className={styles.promptBox}>
          <p className={styles.promptTitle}>{tr('explore.nearbyAskPrompt')}</p>
          <p className={styles.muted}>{tr('explore.nearbyAskDesc')}</p>
          <Button size="sm" variant="primary" onClick={requestLocation}>
            {tr('explore.nearbyAllowCta')}
          </Button>
          <p className={styles.privacyNote}>{tr('explore.nearbyPrivacyNote')}</p>
        </div>
      )}

      {stage === 'hidden' && (
        <div className={styles.stateBox}>
          <p className={styles.muted}>{tr('explore.nearbyHiddenNotice')}</p>
          <Link href="/settings" className={styles.ctaLink}>
            {tr('explore.nearbyManagePrivacy')}
          </Link>
        </div>
      )}

      {stage === 'locating' && (
        <div className={styles.stateBox}>
          <Spinner size="sm" />
          <p className={styles.muted}>{tr('explore.nearbyLocating')}</p>
        </div>
      )}

      {stage === 'denied' && (
        <div className={styles.stateBox}>
          <p className={styles.promptTitle}>{tr('explore.nearbyDeniedTitle')}</p>
          <p className={styles.muted}>{tr('explore.nearbyDeniedDesc')}</p>
          <Button size="sm" variant="secondary" onClick={requestLocation}>
            {tr('explore.tryAgain')}
          </Button>
        </div>
      )}

      {stage === 'error' && (
        <div className={styles.stateBox}>
          <p className={styles.muted}>{errorMessage || tr('explore.nearbyErrorLoad')}</p>
          <Button size="sm" variant="secondary" onClick={() => void loadNearby()}>
            {tr('explore.retry')}
          </Button>
        </div>
      )}

      {stage === 'ready' && items.length === 0 && (
        <p className={styles.muted}>{tr('explore.nearbyEmpty')}</p>
      )}

      {stage === 'ready' && items.length > 0 && (
        <div className={styles.list}>{items.slice(0, 6).map(renderPersonRow)}</div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={tr('explore.nearbyModalTitle')}
        size="md"
      >
        <div className={styles.modalList}>{items.slice(0, 30).map(renderPersonRow)}</div>
      </Modal>
    </section>
  );
}
