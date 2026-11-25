'use client';

import Link from 'next/link';
import { FormEvent, use, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../../components/app-shell';
import { formatApiError } from '../../../lib/error-messages';
import { socialApi, type StoryDetail, type StoryViewEntry } from '../../../lib/social-api';
import styles from './story-viewer.module.css';

const EMOJIS = ['🔥', '❤️', '😂', '⚡', '👏'] as const;

export default function StoryViewerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { addToast } = useToast();
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [slide, setSlide] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [qaText, setQaText] = useState('');
  const [highlightTitle, setHighlightTitle] = useState('');
  const [views, setViews] = useState<StoryViewEntry[]>([]);
  const [showViews, setShowViews] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const detail = await socialApi.getStory(id);
      setStory(detail);
      const tracked = await socialApi.viewStory(id).catch(() => null);
      if (tracked) setStory((prev) => (prev ? { ...prev, viewCount: tracked.viewCount } : prev));
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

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
      setShowViews(true);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const activeMedia = story?.media[slide];

  return (
    <AppShell>
      <div className={styles.viewerWrap}>
        <div className={styles.headerRow}>
          <Link href="/">← Back to feed</Link>
          {story && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Badge variant="accent">{story.audience}</Badge>
              <Badge variant="default">{story.viewCount} views</Badge>
              <Button type="button" variant="ghost" size="sm" onClick={() => void loadViewers()}>
                Viewers
              </Button>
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
            <div className={styles.progressRow} aria-label="Story slides">
              {story.media.map((m, idx) => (
                <span key={m.mediaId} className={`${styles.progressSeg} ${idx <= slide ? styles.progressActive : ''}`} />
              ))}
            </div>

            <div className={styles.stage}>
              {activeMedia?.url ? (
                activeMedia.contentType.startsWith('video/') ? (
                  <video className={styles.media} src={activeMedia.url} controls autoPlay playsInline />
                ) : (
                  <img className={styles.media} src={activeMedia.url} alt={`Story slide ${slide + 1}`} />
                )
              ) : (
                <p>Media preview unavailable without object storage signer</p>
              )}
            </div>

            {story.media.length > 1 && (
              <div className={styles.slideNav}>
                <Button type="button" variant="secondary" disabled={slide === 0} onClick={() => setSlide((s) => Math.max(0, s - 1))}>
                  Prev
                </Button>
                <small>
                  Slide {slide + 1} / {story.media.length}
                </small>
                <Button type="button" variant="secondary" disabled={slide >= story.media.length - 1} onClick={() => setSlide((s) => s + 1)}>
                  Next
                </Button>
              </div>
            )}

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
                <input className={styles.input} value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Reply to this story…" />
                <Button type="submit">Reply</Button>
              </form>
              <div className={styles.replyRow}>
                <input className={styles.input} value={highlightTitle} onChange={(e) => setHighlightTitle(e.target.value)} placeholder="Highlight title (e.g. Tokyo)" />
                <Button type="button" variant="secondary" onClick={() => void saveHighlight()}>Add to Highlight</Button>
              </div>
            </Card>

            {showViews && (
              <Card variant="flat" padding={16}>
                <h3>Story viewers ({views.length})</h3>
                <ul className={styles.viewerList}>
                  {views.map((v) => (
                    <li key={v.viewerId}>
                      <Link href={`/u/${v.viewerId}`}>@{v.viewerId.slice(0, 8)}</Link> — {new Date(v.viewedAt).toLocaleString()}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
