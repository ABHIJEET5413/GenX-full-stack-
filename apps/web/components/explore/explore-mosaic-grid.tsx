'use client';

import { Clapperboard, EyeOff, Heart, Layers, MessageCircle } from 'lucide-react';
import type { ExploreTrendingItem } from '../../lib/social-api';
import { useLocale } from '../app-providers';
import styles from '../../app/explore/explore.module.css';

interface ExploreMosaicGridProps {
  items: ExploreTrendingItem[];
  onOpenPost: (postId: string) => void;
  onNotInterested?: (item: ExploreTrendingItem) => void;
  mosaic?: boolean;
}

export function ExploreMosaicSkeleton({
  count = 10,
  mosaic = true,
}: {
  count?: number;
  mosaic?: boolean;
}) {
  return (
    <div className={mosaic ? styles.mosaicGrid : styles.grid} aria-busy="true">
      {Array.from({ length: count }, (_, idx) => {
        const mod = idx % 10;
        const tallRight = mosaic && mod === 2 && idx + 2 < count;
        const tallLeft = mosaic && mod === 5 && idx + 4 < count;
        const extraClass = tallRight ? styles.tileTallRight : tallLeft ? styles.tileTallLeft : '';
        return <div key={idx} className={`${styles.skeleton} ${extraClass}`} aria-hidden="true" />;
      })}
    </div>
  );
}

export function ExploreMosaicGrid({
  items,
  onOpenPost,
  onNotInterested,
  mosaic = true,
}: ExploreMosaicGridProps) {
  const { tr } = useLocale();

  return (
    <div className={mosaic ? styles.mosaicGrid : styles.grid}>
      {items.map((item, idx) => {
        const mod = idx % 10;
        const tallRight = mosaic && mod === 2 && idx + 2 < items.length;
        const tallLeft = mosaic && mod === 5 && idx + 4 < items.length;
        const shapeClass = tallRight ? styles.tileTallRight : tallLeft ? styles.tileTallLeft : '';

        const thumb = item.thumbnailUrl ?? '';
        const isImageThumb =
          Boolean(thumb) &&
          (item.media[0]?.contentType?.startsWith('image/') ||
            thumb.startsWith('data:image/') ||
            /\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(thumb));

        return (
          <div key={item.id} className={`${styles.tile} ${shapeClass}`}>
            <button
              type="button"
              className={styles.tileTrigger}
              aria-label={item.caption ?? tr('explore.mediaTextPost')}
              onClick={() => onOpenPost(item.id)}
            >
              {item.thumbnailUrl && item.mediaType === 'VIDEO' && !isImageThumb ? (
                <video
                  src={item.thumbnailUrl}
                  muted
                  playsInline
                  preload="metadata"
                  className={styles.media}
                />
              ) : item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.media[0]?.altText ?? item.caption ?? tr('explore.title')}
                  loading="lazy"
                  width={480}
                  height={480}
                  className={styles.media}
                />
              ) : (
                <div className={styles.textFallback}>
                  <span>{item.caption ?? tr('explore.mediaTextPost')}</span>
                </div>
              )}

              {(item.mediaType === 'VIDEO' || item.isMulti) && (
                <span
                  className={styles.typeBadge}
                  aria-label={
                    item.mediaType === 'VIDEO'
                      ? tr('explore.mediaVideoAlt')
                      : tr('explore.mediaMultiBadge')
                  }
                >
                  {item.mediaType === 'VIDEO' ? (
                    <Clapperboard size={14} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Layers size={14} strokeWidth={2} aria-hidden="true" />
                  )}
                </span>
              )}

              <div className={styles.hoverOverlay} aria-hidden="true">
                <span className={styles.statPair}>
                  <Heart size={16} strokeWidth={2} fill="currentColor" />
                  {item.likeCount.toLocaleString('en-US')}
                </span>
                <span className={styles.statPair}>
                  <MessageCircle size={16} strokeWidth={2} fill="currentColor" />
                  {item.commentCount.toLocaleString('en-US')}
                </span>
              </div>
            </button>

            {onNotInterested && (
              <button
                type="button"
                className={styles.dismissBtn}
                aria-label={tr('explore.notInterested')}
                title={tr('explore.notInterested')}
                onClick={(e) => {
                  e.stopPropagation();
                  onNotInterested(item);
                }}
              >
                <EyeOff size={13} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
