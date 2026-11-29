export type ReelWindowState = 'active' | 'preload' | 'adjacent' | 'virtual';

export function getReelWindowState(index: number, activeIndex: number): ReelWindowState {
  if (index === activeIndex) return 'active';
  if (index === activeIndex + 1) return 'preload';
  if (index === activeIndex - 1) return 'adjacent';
  return 'virtual';
}

export function formatCompactCount(count: number): string {
  const safe = Math.max(0, Math.floor(count));
  if (safe < 1000) return String(safe);
  if (safe < 1_000_000) {
    return `${(safe / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
}
