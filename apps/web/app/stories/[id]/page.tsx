'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, use, useCallback, useEffect, useMemo, useState } from 'react';
import { ActionMenu, Badge, Button, Card, Sheet, Spinner, type ActionMenuItem, useToast } from '@genx/ui-kit';
import { Eye, Flag, Sparkles, VolumeX } from 'lucide-react';
import { AppShell } from '../../../components/app-shell';
import { useAuth, useLocale } from '../../../components/app-providers';
import { StoryViewerStage } from '../../../components/stories/story-viewer-stage';
import { formatApiError } from '../../../lib/error-messages';
import { fetchCachedAuthorProfile, recordSeenStoryId } from '../../../lib/feed-hydration';
import { socialApi, type StoryDetail, type StoryViewEntry } from '../../../lib/social-api';
import styles from './story-viewer.module.css';

const EMOJIS = ['🔥', '❤️', '😂', '⚡', '👏'] as const;
const IMAGE_SLIDE_DURATION_MS = 5000;

export default function StoryViewerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();

  const [story, setStory] = useState<StoryDetail | null>(null);
  const [authorLabel, setAuthorLabel] = useState('@story');
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [slide, setSlide] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [paused, setPaused] = useState(false);
  const [holdPaused, setHoldPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [qaText, setQaText] = useState('');
  const [highlightTitle, setHighlightTitle] = useState('');
  const [views, setViews] = useState<StoryViewEntry[]>([]);
  const [viewsOpen, setViewsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setSlide(0);
    setProgressPct(0);
    try {
      const [detail, feedPage] = await Promise.all([
        socialApi.getStory(id),
        socialApi.storyFeed(undefined, 20).catch(() => ({ items: [] as StoryDetail[] })),
      ]);
      setStory(detail);
      setQueueIds(feedPage.items.map((item) => item.id));
      recordSeenStoryId(user?.id, detail.id);
      const prof = await fetchCachedAuthorProfile(detail.authorId).catch(() => null);
      if (prof?.username) setAuthorLabel(`@${prof.username}`);
      const tracked = await socialApi.viewStory(id).catch(() => null);
      if (tracked) setStory((prev) => (prev ? { ...prev, viewCount: tracked.viewCount } : prev));
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const queueIdx = queueIds.indexOf(id);
  const prevStoryId = queueIdx > 0 ? queueIds[queueIdx - 1] : undefined;
  const nextStoryId = queueIdx >= 0 && queueIdx < queueIds.length - 1 ? queueIds[queueIdx + 1] : undefined;

  const goNext = useCallback(() => {
    if (!story) return;
    if (slide < story.media.length - 1) {
      setSlide((s) => s + 1);
      setProgressPct(0);
    } else if (nextStoryId) {
      router.push(`/stories/${encodeURIComponent(nextStoryId)}`);
    } else {
      router.push('/');
    }
  }, [story, slide, nextStoryId, router]);

  const goPrev = useCallback(() => {
    if (slide > 0) {
      setSlide((s) => s - 1);
      setProgressPct(0);
    } else if (prevStoryId) {
      router.push(`/stories/${encodeURIComponent(prevStoryId)}`);
    }
  }, [slide, prevStoryId, router]);

  const activeMedia = story?.media[slide];
  const isVideo = Boolean(activeMedia?.contentType.startsWith('video/'));
  const effectivelyPaused = paused || holdPaused || menuOpen || viewsOpen;

  useEffect(() => {
    if (!story || loading || effectivelyPaused || isVideo) return;
    const stepMs = 50;
    const increment = (stepMs / IMAGE_SLIDE_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setProgressPct((prev) => {
        if (prev + increment >= 100) {
          return 100;
        }
        return prev + increment;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [story, loading, effectivelyPaused, isVideo, slide]);

  useEffect(() => {
    if (!isVideo && progressPct >= 100 && story && !effectivelyPaused) {
      goNext();
    }
  }, [progressPct, isVideo, story, effectivelyPaused, goNext]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        router.push('/');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setMuted((m) => !m);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, router]);

  const votePoll = async (pollId: string, optionIndex: number) => {
    try {
      const res = await socialApi.voteStoryPoll(pollId, optionIndex);
      setStory((prev) =>
        prev
          ? { ...prev, polls: prev.polls.map((p) => (p.id === pollId ? { ...p, counts: res.counts, myVote: optionIndex } : p)) }
          : prev,
      );
      addToast('success', 'Vote recorded.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const react = async (emoji: string) => {
    try {
      await socialApi.reactStory(id, emoji);
      addToast('success', `Reacted ${emoji}`);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      await socialApi.replyStory(id, replyText.trim());
      setReplyText('');
      addToast('success', 'Reply sent to author.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const answerQuestion = async (questionId: string) => {
    if (!qaText.trim()) return;
    try {
      await socialApi.answerStoryQuestion(questionId, qaText.trim());
      setQaText('');
      addToast('success', 'Answer submitted.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const saveHighlight = async () => {
    if (!highlightTitle.trim()) return;
    try {
      await socialApi.createHighlight(highlightTitle.trim(), [id], story?.media[0]?.mediaId);
      setHighlightTitle('');
      addToast('success', 'Saved to highlight collection.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const loadViewers = async () => {
    try {
      const res = await socialApi.storyViews(id);
      setViews(res.items);
      setViewsOpen(true);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const isOwnStory = Boolean(user?.id && story?.authorId === user.id);

  const menuItems = useMemo<ActionMenuItem[]>(() => {
    if (!story) return [];
    if (isOwnStory) {
      return [
        { id: 'viewers', label: `${tr('home.viewersTitle')} (${story.viewCount})`, icon: <Eye size={16} />, onSelect: () => { setMenuOpen(false); void loadViewers(); } },
        { id: 'highlight', label: tr('home.addToHighlight'), icon: <Sparkles size={16} />, onSelect: () => { setMenuOpen(false); setHighlightTitle('Highlights'); } },
      ];
    }
    return [
      {
        id: 'mute',
        label: tr('home.muteStory'),
        icon: <VolumeX size={16} />,
        onSelect: () => {
          setMenuOpen(false);
          void socialApi.setPreference(story.authorId, 'MUTE').then(() => { addToast('info', tr('feed.mutedToast')); router.push('/'); }).catch((err) => addToast('error', formatApiError(err)));
        },
      },
      {
        id: 'report',
        label: tr('home.reportStory'),
        icon: <Flag size={16} />,
        tone: 'danger',
        onSelect: () => {
          setMenuOpen(false);
          void socialApi.reportContent({ targetType: 'POST', targetId: story.id, category: 'OTHER', details: 'Reported via Story Viewer.' }).then(() => addToast('success', tr('feed.postReportedToast'))).catch((err) => addToast('error', formatApiError(err)));
        },
      },
    ];
  }, [story, isOwnStory, tr, addToast, router]);

  return (
    <AppShell>
      <div className={styles.viewerWrap}>
        <div className={styles.headerRow}>
          <Link href="/">← Back to feed</Link>
          {story && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Badge variant="default">{story.viewCount} views</Badge>
              {isOwnStory && (
                <Button type="button" variant="ghost" size="sm" onClick={() => void loadViewers()}>
                  {tr('home.viewersTitle')}
                </Button>
              )}
            </div>
          )}
        </div>

        {loading && (
          <Card variant="flat" padding={28}>
            <Spinner size="md" />
          </Card>
        )}

        {error && (
          <Card variant="flat" padding={28}>
            <p role="alert">{error}</p>
          </Card>
        )}

        {story && (
          <>
            <StoryViewerStage
              story={story}
              authorLabel={authorLabel}
              slideIndex={slide}
              progressPct={progressPct}
              paused={effectivelyPaused}
              muted={muted}
              onTogglePause={() => setPaused((p) => !p)}
              onHoldPause={setHoldPaused}
              onToggleMute={() => setMuted((m) => !m)}
              onPrev={goPrev}
              onNext={goNext}
              onVideoEnded={goNext}
              onVideoProgress={setProgressPct}
              onOpenMenu={() => setMenuOpen(true)}
            />

            {story.polls.map((poll) => {
              const total = poll.counts.reduce((sum, n) => sum + n, 0) || 1;
              return (
                <Card key={poll.id} variant="glass" padding={16} className={styles.stickerCard}>
                  <strong>Poll: {poll.question}</strong>
                  {poll.options.map((opt, idx) => {
                    const count = poll.counts[idx] ?? 0;
                    const pct = Math.round((count / total) * 100);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => void votePoll(poll.id, idx)}
                        className={`${styles.pollOption} ${poll.myVote === idx ? styles.pollSelected : ''}`}
                      >
                        <span>{opt}</span>
                        <small>{pct}% ({count})</small>
                      </button>
                    );
                  })}
                </Card>
              );
            })}

            {story.questions.map((q) => (
              <Card key={q.id} variant="glass" padding={16} className={styles.stickerCard}>
                <strong>Q&amp;A: {q.prompt} ({q.answerCount} answers)</strong>
                <div className={styles.replyRow}>
                  <input className={styles.input} value={qaText} onChange={(e) => setQaText(e.target.value)} placeholder="Type your answer…" />
                  <Button type="button" onClick={() => void answerQuestion(q.id)}>Send</Button>
                </div>
              </Card>
            ))}

            <Card variant="flat" padding={16} className={styles.stickerCard}>
              <div className={styles.reactionBar}>
                {EMOJIS.map((emoji) => (
                  <Button key={emoji} type="button" variant="ghost" size="sm" onClick={() => void react(emoji)}>
                    {emoji}
                  </Button>
                ))}
              </div>
              <form className={styles.replyRow} onSubmit={sendReply}>
                <input
                  className={styles.input}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={tr('home.replyToStoryPlaceholder')}
                />
                <Button type="submit">Reply</Button>
              </form>
              {isOwnStory && (
                <div className={styles.replyRow}>
                  <input className={styles.input} value={highlightTitle} onChange={(e) => setHighlightTitle(e.target.value)} placeholder="Highlight title (e.g. Tokyo)" />
                  <Button type="button" variant="secondary" onClick={() => void saveHighlight()}>{tr('home.addToHighlight')}</Button>
                </div>
              )}
            </Card>
          </>
        )}
      </div>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={tr('feed.moreOptions')} size="sm">
        <ActionMenu items={menuItems} ariaLabel={tr('feed.moreOptions')} />
      </Sheet>

      <Sheet open={viewsOpen} onClose={() => setViewsOpen(false)} title={`${tr('home.viewersTitle')} (${views.length})`} size="sm">
        {views.length === 0 ? (
          <p style={{ color: 'var(--muted)', margin: 0 }}>{tr('home.noViewersYet')}</p>
        ) : (
          <ul className={styles.viewerList}>
            {views.map((v) => (
              <li key={v.viewerId}>
                <Link href={`/u/${v.viewerId}`}>@{v.viewerId.slice(0, 8)}</Link> — {new Date(v.viewedAt).toLocaleString()}
              </li>
            ))}
          </ul>
        )}
      </Sheet>
    </AppShell>
  );
}
