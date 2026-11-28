'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { useLocale } from './app-providers';
import styles from './profile-view.module.css';

function renderBioTokens(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(@[a-zA-Z0-9_]{3,20}|#[a-zA-Z0-9_]{1,40})/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('@')) {
      const uname = token.slice(1).toLowerCase();
      parts.push(
        <Link key={key++} href={`/u/${uname}`} className={styles.bioMention}>
          {token}
        </Link>,
      );
    } else {
      parts.push(
        <Link
          key={key++}
          href={`/search?q=${encodeURIComponent(token)}&type=posts`}
          className={styles.bioMention}
        >
          {token}
        </Link>,
      );
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts;
}

function formatWebsiteLabel(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/$/, '');
    const combined = `${host}${path}`;
    return combined.length > 36 ? `${combined.slice(0, 35)}…` : combined;
  } catch {
    return null;
  }
}

export function ProfileBioBlock({
  name,
  bio,
  website,
}: {
  name: string;
  bio: string | null;
  website: string | null;
}) {
  const { tr } = useLocale();
  const [expanded, setExpanded] = useState(false);

  const lines = bio ? bio.split(/\r?\n/) : [];
  const isLong = Boolean(bio && (lines.length > 3 || bio.length > 110));
  const websiteLabel = website ? formatWebsiteLabel(website) : null;

  return (
    <div className={styles.bioBlock}>
      <div className={styles.displayName}>{name}</div>
      {bio && (
        <div className={styles.bioWrap}>
          <p className={`${styles.bioText} ${!expanded && isLong ? styles.bioClamped : ''}`}>
            {renderBioTokens(bio)}
          </p>
          {isLong && (
            <button
              type="button"
              className={styles.moreBtn}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? tr('profileV2.lessBio') : tr('profileV2.moreBio')}
            </button>
          )}
        </div>
      )}
      {website && websiteLabel && (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className={styles.websiteLink}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          <span>{websiteLabel}</span>
        </a>
      )}
    </div>
  );
}
