'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Button, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../../components/app-providers';
import { AppShell } from '../../../components/app-shell';
import { AvatarPhotoSheet, ProfileAvatarCircle } from '../../../components/avatar-photo-sheet';
import { formatApiError } from '../../../lib/error-messages';
import { socialApi, type MyProfileEditView } from '../../../lib/social-api';
import styles from './edit.module.css';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

function isValidHttpsWebsite(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' && url.hostname.includes('.');
  } catch {
    return false;
  }
}

export default function EditProfilePage() {
  const router = useRouter();
  const { authStatus, user, setSession } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();

  const [initial, setInitial] = useState<MyProfileEditView | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [availState, setAvailState] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [remainingChanges, setRemainingChanges] = useState(2);

  useEffect(() => {
    if (authStatus !== 'authenticated' || user?.accountType !== 'NORMAL') return;
    setLoading(true);
    setLoadError('');
    void socialApi
      .myProfileEdit()
      .then((meta) => {
        setInitial(meta);
        setName(meta.name);
        setUsername(meta.username);
        setBio(meta.bio ?? '');
        setWebsite(meta.website ?? '');
        setAvatarUrl(meta.avatarUrl);
        setRemainingChanges(meta.usernameChangesRemaining ?? 2);
      })
      .catch((err) => setLoadError(formatApiError(err)))
      .finally(() => setLoading(false));
  }, [authStatus, user?.accountType]);

  const normalizedUsername = username.trim().toLowerCase();
  const usernameChanged = initial ? normalizedUsername !== initial.username.toLowerCase() : false;

  useEffect(() => {
    if (!initial || !usernameChanged) {
      setAvailState('idle');
      return;
    }
    if (!USERNAME_RE.test(normalizedUsername)) {
      setAvailState('invalid');
      return;
    }
    setAvailState('checking');
    let cancelled = false;
    const timer = setTimeout(() => {
      void socialApi
        .checkUsernameAvailable(normalizedUsername)
        .then((res) => {
          if (cancelled) return;
          if (!res.valid) setAvailState('invalid');
          else setAvailState(res.available ? 'available' : 'taken');
        })
        .catch(() => {
          if (!cancelled) setAvailState('idle');
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [initial, normalizedUsername, usernameChanged]);

  const bioLines = useMemo(() => (bio ? bio.split(/\r?\n/).length : 0), [bio]);
  const nameValid = name.trim().length >= 1 && name.trim().length <= 50;
  const bioValid = bio.length <= 150 && bioLines <= 4;
  const websiteValid = isValidHttpsWebsite(website);
  const usernameValid =
    !usernameChanged ||
    (USERNAME_RE.test(normalizedUsername) &&
      remainingChanges > 0 &&
      availState !== 'taken' &&
      availState !== 'checking');

  const dirty = Boolean(
    initial &&
      (name.trim() !== initial.name ||
        normalizedUsername !== initial.username.toLowerCase() ||
        bio !== (initial.bio ?? '') ||
        website.trim() !== (initial.website ?? '')),
  );

  const canSubmit = Boolean(dirty && nameValid && bioValid && websiteValid && usernameValid && !saving);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const handleBack = () => {
    if (dirty && !window.confirm(tr('editProfile.unsavedConfirm'))) return;
    router.push(initial ? `/u/${initial.username}` : '/profile');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !initial) return;
    setSaving(true);
    try {
      const updated = await socialApi.patchMyProfile({
        name: name.trim(),
        username: normalizedUsername,
        bio: bio.trim() ? bio.replace(/\r\n/g, '\n') : null,
        website: website.trim() ? website.trim() : null,
      });
      const nextUsername = updated.username ?? normalizedUsername;
      const nextName = updated.name ?? name.trim();
      setInitial({
        ...initial,
        username: nextUsername,
        name: nextName,
        bio: bio.trim() ? bio.replace(/\r\n/g, '\n') : null,
        website: website.trim() ? website.trim() : null,
        usernameChangesRemaining: updated.usernameChangesRemaining ?? remainingChanges,
      });
      if (typeof updated.usernameChangesRemaining === 'number') {
        setRemainingChanges(updated.usernameChangesRemaining);
      }
      if (user) {
        setSession({
          ...user,
          username: nextUsername,
          name: nextName,
          avatarUrl: updated.avatarUrl ?? avatarUrl ?? user.avatarUrl ?? null,
          avatarSmallUrl: updated.avatarSmallUrl ?? user.avatarSmallUrl ?? null,
        });
      }
      addToast('success', tr('editProfile.savedToast'));
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS') {
    return (
      <AppShell>
        <div className={styles.wrap} style={{ textAlign: 'center', paddingTop: 48 }}>
          <p>{tr('editProfile.guestLocked')}</p>
          <Link href="/complete-account">
            <Button type="button">{tr('guest.completeButton')}</Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className={styles.wrap}>
        <div className={styles.topBar}>
          <h1>{tr('editProfile.title')}</h1>
          <Button type="button" variant="ghost" size="sm" onClick={handleBack}>
            ← {tr('archivePage.backToProfile')}
          </Button>
        </div>

        {loading && (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <Spinner size="md" />
          </div>
        )}

        {!loading && loadError && <p className={styles.hintErr}>{loadError}</p>}

        {!loading && initial && (
          <>
            <div className={styles.avatarCard}>
              <div className={styles.avatarMeta}>
                <ProfileAvatarCircle
                  avatarUrl={avatarUrl}
                  name={name || initial.name}
                  username={initial.username}
                  size={60}
                />
                <div className={styles.avatarNames}>
                  <strong>{initial.username}</strong>
                  <span>{name || initial.name}</span>
                </div>
              </div>
              <Button type="button" size="sm" variant="secondary" onClick={() => setSheetOpen(true)}>
                {tr('editProfile.changePhoto')}
              </Button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className={styles.form} noValidate>
              <label className={styles.field}>
                <span className={styles.labelRow}>
                  <span>{tr('editProfile.nameLabel')}</span>
                  <span className={styles.counter}>{name.trim().length}/50</span>
                </span>
                <input
                  className={styles.input}
                  value={name}
                  maxLength={50}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                {!nameValid && <span className={styles.hintErr}>Name is required (max 50 characters).</span>}
              </label>

              <label className={styles.field}>
                <span className={styles.labelRow}>
                  <span>{tr('editProfile.usernameLabel')}</span>
                  {availState === 'checking' && <span className={styles.hint}>Checking…</span>}
                  {availState === 'available' && <span className={styles.hintOk}>{tr('editProfile.usernameAvailable')}</span>}
                  {availState === 'taken' && <span className={styles.hintErr}>{tr('editProfile.usernameTaken')}</span>}
                  {availState === 'invalid' && <span className={styles.hintErr}>{tr('editProfile.usernameInvalid')}</span>}
                </span>
                <input
                  className={styles.input}
                  value={username}
                  maxLength={20}
                  autoCapitalize="none"
                  autoCorrect="off"
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  required
                />
                <span className={styles.hint}>
                  {tr('editProfile.usernameLimitLeft').replace('{count}', String(remainingChanges))}
                </span>
              </label>

              <label className={styles.field}>
                <span className={styles.labelRow}>
                  <span>{tr('editProfile.bioLabel')}</span>
                  <span className={styles.counter}>{bio.length}/150</span>
                </span>
                <textarea
                  className={styles.textarea}
                  value={bio}
                  maxLength={150}
                  rows={4}
                  onChange={(e) => setBio(e.target.value)}
                />
                {bioLines > 4 && <span className={styles.hintErr}>Bio can have at most 4 lines.</span>}
              </label>

              <label className={styles.field}>
                <span className={styles.labelRow}>
                  <span>{tr('editProfile.websiteLabel')}</span>
                </span>
                <input
                  type="url"
                  className={styles.input}
                  value={website}
                  maxLength={200}
                  placeholder="https://example.com"
                  onChange={(e) => setWebsite(e.target.value)}
                />
                {!websiteValid && <span className={styles.hintErr}>Enter a valid https:// URL.</span>}
              </label>

              <div className={styles.submitRow}>
                <Button type="submit" disabled={!canSubmit} loading={saving}>
                  {saving ? tr('editProfile.submitting') : tr('editProfile.submit')}
                </Button>
              </div>
            </form>

            <section className={styles.personalBox}>
              <h2>{tr('editProfile.personalInfoTitle')}</h2>
              <p className={styles.personalNote}>{tr('editProfile.personalInfoNote')}</p>
              <div className={styles.readOnlyGrid}>
                <div className={styles.readOnlyItem}>
                  <span className={styles.readOnlyLabel}>{tr('editProfile.emailLabel')}</span>
                  <span className={styles.readOnlyValue}>{initial.email || '—'}</span>
                </div>
                <div className={styles.readOnlyItem}>
                  <span className={styles.readOnlyLabel}>{tr('editProfile.dobLabel')}</span>
                  <span className={styles.readOnlyValue}>{initial.dob || '—'}</span>
                </div>
              </div>
            </section>

            <AvatarPhotoSheet
              open={sheetOpen}
              onClose={() => setSheetOpen(false)}
              hasCurrentPhoto={Boolean(avatarUrl)}
              onUpdated={(large) => {
                setAvatarUrl(large);
                setInitial((prev) => (prev ? { ...prev, avatarUrl: large } : prev));
              }}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}
