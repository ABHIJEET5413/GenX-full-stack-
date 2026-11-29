import { type CSSProperties } from 'react';
import s from './skeleton.module.css';

export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  circle?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius = 8,
  circle = false,
  className,
  style,
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`${s['skeleton']} ${circle ? s['circle'] : ''} ${className ?? ''}`}
      style={{
        width,
        height,
        borderRadius: circle ? '50%' : radius,
        ...style,
      }}
    />
  );
}

export function StoryTraySkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={s['storyTray']} aria-busy="true" aria-label="Loading stories">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className={s['storyCell']}>
          <Skeleton width={64} height={64} circle />
          <Skeleton width={48} height={10} radius={5} />
        </div>
      ))}
    </div>
  );
}

export function PostCardSkeleton() {
  return (
    <div className={s['postCard']} aria-busy="true" aria-label="Loading post">
      <div className={s['postHead']}>
        <Skeleton width={38} height={38} circle />
        <div className={s['postHeadMeta']}>
          <Skeleton width={120} height={13} radius={6} />
          <Skeleton width={76} height={10} radius={5} />
        </div>
      </div>
      <Skeleton width="100%" height={360} radius={12} />
      <div className={s['postFoot']}>
        <Skeleton width={90} height={13} radius={6} />
        <Skeleton width="82%" height={12} radius={6} />
        <Skeleton width="54%" height={12} radius={6} />
      </div>
    </div>
  );
}
