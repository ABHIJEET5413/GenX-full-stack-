import { canonicalYouTubeUrl, extractYouTubeVideoId } from '@genx/shared-types';

export type WatchYouTubeSearchItem = {
  videoId: string;
  url: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  category: string;
  durationLabel?: string;
};

export type WatchYouTubeSearchResult = {
  source: 'DIRECT_URL' | 'YOUTUBE_API' | 'CURATED_CATALOG';
  items: WatchYouTubeSearchItem[];
};

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

const CURATED_CATALOG: readonly WatchYouTubeSearchItem[] = [
  { videoId: 'lTRiuFIWV54', url: canonicalYouTubeUrl('lTRiuFIWV54'), title: '1 A.M Study Session — Late Night Lofi Beats', channelTitle: 'Lofi Girl', thumbnailUrl: thumb('lTRiuFIWV54'), category: 'Music', durationLabel: '61:15' },
  { videoId: 'n61ULEU7CO0', url: canonicalYouTubeUrl('n61ULEU7CO0'), title: 'Best of Lofi Hip Hop — Midnight Drive Mix', channelTitle: 'Lofi Girl', thumbnailUrl: thumb('n61ULEU7CO0'), category: 'Late Night', durationLabel: '54:20' },
  { videoId: 'aqz-KE-bpKQ', url: canonicalYouTubeUrl('aqz-KE-bpKQ'), title: 'Big Buck Bunny 60fps 4K — Official Blender Open Movie', channelTitle: 'Blender', thumbnailUrl: thumb('aqz-KE-bpKQ'), category: 'Movies', durationLabel: '10:35' },
  { videoId: 'eRsGyueVLvQ', url: canonicalYouTubeUrl('eRsGyueVLvQ'), title: 'Sintel — Fantasy Short Film (Open Movie)', channelTitle: 'Blender', thumbnailUrl: thumb('eRsGyueVLvQ'), category: 'Movies', durationLabel: '14:48' },
  { videoId: 'R6MlUcmOul8', url: canonicalYouTubeUrl('R6MlUcmOul8'), title: 'Tears of Steel — Sci-Fi Short Film 4K', channelTitle: 'Blender', thumbnailUrl: thumb('R6MlUcmOul8'), category: 'Movies', durationLabel: '12:14' },
  { videoId: 'UXqq0ZvbOnk', url: canonicalYouTubeUrl('UXqq0ZvbOnk'), title: 'Spring — Animated Short Film', channelTitle: 'Blender Studio', thumbnailUrl: thumb('UXqq0ZvbOnk'), category: 'Anime', durationLabel: '07:44' },
  { videoId: 'WhWc3b3KhnY', url: canonicalYouTubeUrl('WhWc3b3KhnY'), title: 'Sprite Fright — Comedy Horror Animated Short', channelTitle: 'Blender Studio', thumbnailUrl: thumb('WhWc3b3KhnY'), category: 'Comedy', durationLabel: '10:29' },
  { videoId: '5qap5aO4i9A', url: canonicalYouTubeUrl('5qap5aO4i9A'), title: 'Chillhop Essentials — Rainy Night Lofi Mix', channelTitle: 'Chillhop Music', thumbnailUrl: thumb('5qap5aO4i9A'), category: 'Chill', durationLabel: '45:12' },
  { videoId: 'rUxyKA_-grg', url: canonicalYouTubeUrl('rUxyKA_-grg'), title: 'lofi hip hop radio — beats to sleep/chill to', channelTitle: 'Lofi Girl', thumbnailUrl: thumb('rUxyKA_-grg'), category: 'Late Night', durationLabel: 'LIVE' },
  { videoId: '7NOSDKb0HlU', url: canonicalYouTubeUrl('7NOSDKb0HlU'), title: 'Chillhop Radio — jazzy & lofi hip hop beats', channelTitle: 'Chillhop Music', thumbnailUrl: thumb('7NOSDKb0HlU'), category: 'Study', durationLabel: 'LIVE' },
  { videoId: '21X5lGlDOfg', url: canonicalYouTubeUrl('21X5lGlDOfg'), title: 'NASA Live: Official Stream of NASA TV', channelTitle: 'NASA', thumbnailUrl: thumb('21X5lGlDOfg'), category: 'Chill', durationLabel: 'LIVE' },
  { videoId: 'xRPjKQtRXR8', url: canonicalYouTubeUrl('xRPjKQtRXR8'), title: 'Earth From Space 4K — Relaxing Ambient Space View', channelTitle: 'NASA UHD', thumbnailUrl: thumb('xRPjKQtRXR8'), category: 'Late Night', durationLabel: 'LIVE' },
  { videoId: 'LXb3EKWsInQ', url: canonicalYouTubeUrl('LXb3EKWsInQ'), title: 'COSTA RICA IN 4K 60fps HDR (Ultra HD)', channelTitle: 'Jacob + Katie Schwarz', thumbnailUrl: thumb('LXb3EKWsInQ'), category: 'Chill', durationLabel: '05:14' },
  { videoId: 'ysz5S6PUM-U', url: canonicalYouTubeUrl('ysz5S6PUM-U'), title: 'Cosmos Laundromat — Animated Sci-Fi Short', channelTitle: 'Blender', thumbnailUrl: thumb('ysz5S6PUM-U'), category: 'Movies', durationLabel: '12:10' },
  { videoId: 'M7lc1UVf-VE', url: canonicalYouTubeUrl('M7lc1UVf-VE'), title: 'YouTube Developers — Official Demo Stream', channelTitle: 'YouTube Developers', thumbnailUrl: thumb('M7lc1UVf-VE'), category: 'Study', durationLabel: '22:18' },
  { videoId: 'DWcJFNfaw9c', url: canonicalYouTubeUrl('DWcJFNfaw9c'), title: 'Coffee Shop Ambience & Soft Jazz Rainy Day', channelTitle: 'Cozy Lounge', thumbnailUrl: thumb('DWcJFNfaw9c'), category: 'Study', durationLabel: 'LIVE' },
  { videoId: 'tgbNymZ7vqY', url: canonicalYouTubeUrl('tgbNymZ7vqY'), title: 'The Muppets — Bohemian Rhapsody Comedy Classic', channelTitle: 'The Muppets', thumbnailUrl: thumb('tgbNymZ7vqY'), category: 'Comedy', durationLabel: '04:47' },
  { videoId: 'YE7VzlLtp-4', url: canonicalYouTubeUrl('YE7VzlLtp-4'), title: 'Big Buck Bunny — Classic HD Open Short', channelTitle: 'Blender', thumbnailUrl: thumb('YE7VzlLtp-4'), category: 'Movies', durationLabel: '09:57' },
  { videoId: 'BddP6PYo2gs', url: canonicalYouTubeUrl('BddP6PYo2gs'), title: 'Kesariya — Romantic Hindi Melody (Official Video)', channelTitle: 'Sony Music India', thumbnailUrl: thumb('BddP6PYo2gs'), category: 'Bollywood', durationLabel: '02:53' },
  { videoId: 'sK7riqg2mr4', url: canonicalYouTubeUrl('sK7riqg2mr4'), title: 'Agar Tum Saath Ho — Hindi Soulful Acoustic Mix', channelTitle: 'T-Series', thumbnailUrl: thumb('sK7riqg2mr4'), category: 'Bollywood', durationLabel: '05:41' },
  { videoId: 'kJQP7kiw5Fk', url: canonicalYouTubeUrl('kJQP7kiw5Fk'), title: 'Despacito — Global Music Video', channelTitle: 'Luis Fonsi', thumbnailUrl: thumb('kJQP7kiw5Fk'), category: 'Music', durationLabel: '04:42' },
  { videoId: 'dQw4w9WgXcQ', url: canonicalYouTubeUrl('dQw4w9WgXcQ'), title: 'Rick Astley — Never Gonna Give You Up (4K Remaster)', channelTitle: 'Rick Astley', thumbnailUrl: thumb('dQw4w9WgXcQ'), category: 'Comedy', durationLabel: '03:33' },
  { videoId: 'fJ9rUzIMcZQ', url: canonicalYouTubeUrl('fJ9rUzIMcZQ'), title: 'Queen — Bohemian Rhapsody (Official Remastered)', channelTitle: 'Queen Official', thumbnailUrl: thumb('fJ9rUzIMcZQ'), category: 'Music', durationLabel: '05:59' },
  { videoId: 'TcMBFSGVi1c', url: canonicalYouTubeUrl('TcMBFSGVi1c'), title: 'Marvel Studios — Official Cinema Trailer', channelTitle: 'Marvel Entertainment', thumbnailUrl: thumb('TcMBFSGVi1c'), category: 'Trailers', durationLabel: '02:26' },
  { videoId: 'vKQi3bBA1y8', url: canonicalYouTubeUrl('vKQi3bBA1y8'), title: 'The Matrix — Classic Sci-Fi Official Trailer', channelTitle: 'Warner Bros.', thumbnailUrl: thumb('vKQi3bBA1y8'), category: 'Trailers', durationLabel: '02:30' },
  { videoId: 'tgbNymZ7vqY', url: canonicalYouTubeUrl('tgbNymZ7vqY'), title: 'Bohemian Rhapsody — Muppets Comedy Classic', channelTitle: 'The Muppets', thumbnailUrl: thumb('tgbNymZ7vqY'), category: 'Comedy', durationLabel: '04:47' },
  { videoId: 'hHW1oY26kxQ', url: canonicalYouTubeUrl('hHW1oY26kxQ'), title: 'Anime Rainy Tokyo Night — Lo-Fi Chill Session', channelTitle: 'Midnight Beats', thumbnailUrl: thumb('hHW1oY26kxQ'), category: 'Anime', durationLabel: '38:40' },
  { videoId: 'gnyW6uaUgk4', url: canonicalYouTubeUrl('gnyW6uaUgk4'), title: 'Cyberpunk Arcade Synthwave — Gaming Mix', channelTitle: 'Neon Arcade', thumbnailUrl: thumb('gnyW6uaUgk4'), category: 'Gaming', durationLabel: '42:10' },
];

type CacheEntry = { expiresAt: number; result: WatchYouTubeSearchResult };
const SEARCH_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000;

async function resolveOEmbedTitle(videoId: string): Promise<{ title: string; author: string } | null> {
  try {
    const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalYouTubeUrl(videoId))}&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(2_500) });
    if (!res.ok) return null;
    const body = (await res.json()) as { title?: string; author_name?: string };
    return { title: body.title || `YouTube · ${videoId}`, author: body.author_name || 'YouTube' };
  } catch {
    return null;
  }
}

export async function searchYouTubeVideos(rawQuery: string, limit = 10): Promise<WatchYouTubeSearchResult> {
  const q = rawQuery.trim();
  const safeLimit = Math.max(1, Math.min(20, limit));
  if (!q) return { source: 'CURATED_CATALOG', items: CURATED_CATALOG.slice(0, safeLimit) };

  // Tier 1: Direct YouTube URL / 11-char Video ID + official oEmbed lookup (zero quota).
  const directId = extractYouTubeVideoId(q);
  if (directId) {
    const meta = await resolveOEmbedTitle(directId);
    return {
      source: 'DIRECT_URL',
      items: [{
        videoId: directId,
        url: canonicalYouTubeUrl(directId),
        title: meta?.title ?? `YouTube Video (${directId})`,
        channelTitle: meta?.author ?? 'YouTube',
        thumbnailUrl: thumb(directId),
        category: 'Direct Link',
      }],
    };
  }

  const cacheKey = `${q.toLowerCase()}:${safeLimit}`;
  const cached = SEARCH_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.result;

  // Tier 2: Official YouTube Data API v3 when YOUTUBE_API_KEY is configured (videoEmbeddable=true).
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (apiKey) {
    try {
      const params = new URLSearchParams({
        part: 'snippet',
        type: 'video',
        videoEmbeddable: 'true',
        safeSearch: 'moderate',
        maxResults: String(safeLimit),
        q,
        key: apiKey,
      });
      const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`, {
        signal: AbortSignal.timeout(4_500),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          items?: Array<{
            id?: { videoId?: string };
            snippet?: { title?: string; channelTitle?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } } };
          }>;
        };
        const items: WatchYouTubeSearchItem[] = (data.items ?? [])
          .filter((it) => typeof it.id?.videoId === 'string' && it.id.videoId.length === 11)
          .map((it) => {
            const vid = it.id!.videoId!;
            return {
              videoId: vid,
              url: canonicalYouTubeUrl(vid),
              title: it.snippet?.title ?? `YouTube · ${vid}`,
              channelTitle: it.snippet?.channelTitle ?? 'YouTube',
              thumbnailUrl: it.snippet?.thumbnails?.high?.url ?? it.snippet?.thumbnails?.medium?.url ?? thumb(vid),
              category: 'YouTube',
            };
          });
        if (items.length > 0) {
          const result: WatchYouTubeSearchResult = { source: 'YOUTUBE_API', items };
          if (SEARCH_CACHE.size > 300) SEARCH_CACHE.clear();
          SEARCH_CACHE.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, result });
          return result;
        }
      }
    } catch { /* graceful fallback to curated catalog below */ }
  }

  // Tier 3: Curated embeddable catalog fallback (instant, zero quota, works offline/tests).
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
  const scored = CURATED_CATALOG.map((item) => {
    const hay = `${item.title} ${item.channelTitle} ${item.category}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (item.category.toLowerCase() === tok) score += 4;
      else if (hay.includes(tok)) score += 2;
    }
    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, safeLimit)
    .map((entry) => entry.item);

  return {
    source: 'CURATED_CATALOG',
    items: scored.length > 0 ? scored : CURATED_CATALOG.slice(0, Math.min(safeLimit, 8)),
  };
}
