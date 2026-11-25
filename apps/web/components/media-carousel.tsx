'use client';

import { useState, type KeyboardEvent } from 'react';
import type { MediaAttachment } from '../lib/social-types';
import styles from './media-carousel.module.css';

export function MediaCarousel({ media }: { media: MediaAttachment[] }) {
  const [index, setIndex] = useState(0);
  const [showAlt, setShowAlt] = useState(false);

  const count = media.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;
  const current = media[safeIndex];

  const prev = () => setIndex((i) => (i <= 0 ? count - 1 : i - 1));
  const next = () => setIndex((i) => (i >= count - 1 ? 0 : i + 1));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    }
  };

  if (!current) {
    return (
      <div className={styles.carousel}>
        <div className={styles.stage}>
          <div className={styles.fallback} aria-label="Post media is unavailable">
            <span>GENX</span>
            <small>No media preview available</small>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Post media"
      tabIndex={count > 1 ? 0 : undefined}
      onKeyDown={onKeyDown}
    >
      <div className={styles.stage}>
        {current.url ? (
          current.contentType.startsWith('video/') ? (
            <video className={styles.media} controls src={current.url}>
              Your browser cannot play this video.
            </video>
          ) : (
            <img
              className={styles.media}
              src={current.url}
              alt={current.altText || `GenX post slide ${safeIndex + 1}`}
            />
          )
        ) : (
          <div className={styles.fallback} aria-label="Post media is temporarily unavailable">
            <span>GENX</span>
            <small>{current.altText || current.contentType}</small>
          </div>
        )}

        {count > 1 && (
          <>
            <span className={styles.counter} aria-live="polite">
              {safeIndex + 1} / {count}
            </span>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.prev}`}
              onClick={prev}
              aria-label="Previous slide"
            >
              ‹
            </button>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.next}`}
              onClick={next}
              aria-label="Next slide"
            >
              ›
            </button>
          </>
        )}

        {current.altText && (
          <button
            type="button"
            className={styles.altBadge}
            onClick={() => setShowAlt((v) => !v)}
            aria-expanded={showAlt}
          >
            ALT
          </button>
        )}
      </div>

      {showAlt && current.altText && <p className={styles.altCaption}>{current.altText}</p>}

      {count > 1 && (
        <div className={styles.dots} role="tablist" aria-label="Media slides">
          {media.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === safeIndex}
              aria-label={`Slide ${i + 1} of ${count}`}
              className={`${styles.dot} ${i === safeIndex ? styles.dotActive : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
