'use client';

import type { MediaAttachment } from '../lib/social-types';
import { PostMedia } from './post-card/post-media';

export function MediaCarousel({ media }: { media: MediaAttachment[] }) {
  return <PostMedia media={media} />;
}
