'use client';

import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Clapperboard,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Music2,
  Pause,
  Play,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Avatar } from '@genx/ui-kit';
import { normalizeFeedAuthor, parseCaptionSegments } from '../../lib/feed-format';
import type { ReelSummary } from '../../lib/social-api';
import { useLocale } from '../app-providers';
import { FollowButton } from '../follow-button';
import { formatCompactCount, type ReelWindowState } from './reel-window';
import s from '../../app/reels/reels.module.css';

interface ReelStageCardProps {
  reel: ReelSummary;
  index: number;
  windowState: ReelWindowState;
  muted: boolean;
  paused: boolean;
  isOwner: boolean;
  isAnonymous: boolean;
  liked: boolean;
  likeCount: number;
  saved: boolean;
  commentCount: number;
  onRegisterSlot: (idx: number, node: HTMLDivElement | null) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onLike: (onlyLike?: boolean) => void;
  onToggleSave: () => void;
  onOpenComments: () => void;
  onOpenShare: () => void;
  onOpenMore: () => void;
  onViewed: (reelId: string) => void;
}

export function ReelStageCard({
  reel,
  index,
  windowState,
  muted,
  paused,
  isOwner,
  isAnonymous,
  liked,
  likeCount,
  saved,
  commentCount,
  onRegisterSlot,
  onTogglePause,
  onToggleMute,
  onLike,
  onToggleSave,
  onOpenComments,
  onOpenShare,
  onOpenMore,
  onViewed,
}: ReelStageCardProps) {
  const { tr } = useLocale();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const viewedOnceRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [heartBurstKey, setHeartBurstKey] = useState(0);
  const [stateFlash, setStateFlash] = useState<'play' | 'pause' | null>(null);

  const isActive = windowState === 'active';
  const media = reel.media[0];
  const author = normalizeFeedAuthor(reel.authorId, reel.author);
  const captionText = reel.caption ?? '';
  const hasLongCaption = captionText.length > 75;
  const shownCaption =
    !captionExpanded && hasLongCaption ? `${captionText.slice(0, 75).trimEnd()}…` : captionText;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = muted;
  }, [muted]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isActive && !paused) {
      vid.play()?.catch(() => undefined);
      if (!viewedOnceRef.current) {
        viewedOnceRef.current = true;
        onViewed(reel.id);
      }
    } else {
      vid.pause();
      if (!isActive) vid.currentTime = 0;
    }
  }, [isActive, paused, reel.id, onViewed]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handleStageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 260) {
      if (tapTimerRef.current) {
        window.clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      lastTapRef.current = 0;
      setHeartBurstKey((k) => k + 1);
      if (!isAnonymous) onLike(true);
      return;
    }
    lastTapRef.current = now;
    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      setStateFlash(paused ? 'play' : 'pause');
      window.setTimeout(() => setStateFlash(null), 550);
      onTogglePause();
    }, 220);
  };

  const handleSeek = (rawVal: string) => {
    const vid = videoRef.current;
    const num = Number(rawVal);
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    vid.currentTime = (num / 1000) * vid.duration;
    setProgress(num);
  };

  const showFollow = !isAnonymous && !isOwner && Boolean(reel.authorId);

  return (
    <section
      ref={(el) => onRegisterSlot(index, el as HTMLDivElement | null)}
      data-reel-index={index}
      className={s.reelSlot}
      aria-label={captionText || tr('reels.title')}
    >
      <div className={s.reelUnit}>
        <div className={s.stageFrame} onClick={handleStageTap}>
          {windowState === 'virtual' || !media?.url ? (
            <div className={s.virtualPoster} aria-hidden="true">
              <Clapperboard size={34} strokeWidth={1.6} />
              <span>{captionText.slice(0, 64) || tr('reels.title')}</span>
            </div>
          ) : (
            <video
              ref={videoRef}
              className={s.video}
              src={media.url}
              playsInline
              loop
              muted={muted}
              preload={windowState === 'adjacent' ? 'metadata' : 'auto'}
              onTimeUpdate={() => {
                const vid = videoRef.current;
                if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
                setProgress(Math.round((vid.currentTime / vid.duration) * 1000));
              }}
            />
          )}

          <div className={s.stageTopGrad} aria-hidden="true" />
          <div className={s.stageBottomGrad} aria-hidden="true" />

          <button
            type="button"
            className={s.muteBtn}
            aria-label={muted ? tr('reels.unmuteAudio') : tr('reels.muteAudio')}
            aria-pressed={!muted}
            onClick={(e) => {
              e.stopPropagation();
              onToggleMute();
            }}
          >
            {muted ? <VolumeX size={18} strokeWidth={2} /> : <Volume2 size={18} strokeWidth={2} />}
          </button>

          {paused && isActive && (
            <div className={s.pausedBadge} aria-label={tr('reels.pauseVideo')}>
              <Play size={28} fill="currentColor" strokeWidth={1.5} />
            </div>
          )}

          {stateFlash && !paused && (
            <div className={s.stateFlash} aria-hidden="true">
              {stateFlash === 'play' ? <Play size={26} fill="currentColor" /> : <Pause size={26} fill="currentColor" />}
            </div>
          )}

          {heartBurstKey > 0 && (
            <div key={heartBurstKey} className={s.heartBurst} aria-hidden="true">
              <Heart size={72} fill="currentColor" strokeWidth={0} />
            </div>
          )}

          <div className={s.bottomOverlay} onClick={(e) => e.stopPropagation()}>
            <div className={s.authorRow}>
              <Link href={author.handleHref ?? '/profile'} className={s.authorLink}>
                <Avatar size="sm" name={author.username} {...(author.avatarUrl ? { src: author.avatarUrl } : {})} />
                <span className={s.authorName}>@{author.username}</span>
                {author.verifiedBadge && <BadgeCheck size={14} style={{ color: 'var(--accent)' }} />}
              </Link>
              {showFollow && reel.authorId && (
                <FollowButton
                  targetUserId={reel.authorId}
                  targetUsername={author.username}
                  initialState={reel.author?.followStatus ?? (reel.author?.isFollowedByMe ? 'FOLLOWING' : 'NONE')}
                  followsMe={false}
                  targetIsPrivate={Boolean(reel.author?.isPrivate)}
                  size="sm"
                />
              )}
            </div>

            {captionText && (
              <p className={s.caption}>
                {parseCaptionSegments(shownCaption).map((seg, idx) =>
                  seg.type === 'text' ? (
                    <Fragment key={idx}>{seg.value}</Fragment>
                  ) : (
                    <Link key={idx} href={seg.target} className={s.captionLink}>
                      {seg.value}
                    </Link>
                  ),
                )}
                {hasLongCaption && (
                  <button
                    type="button"
                    className={s.moreCaptionBtn}
                    onClick={() => setCaptionExpanded((v) => !v)}
                  >
                    {captionExpanded ? ` ${tr('reels.lessCaption')}` : ` ${tr('reels.moreCaption')}`}
                  </button>
                )}
              </p>
            )}

            <div className={s.audioPill}>
              <Music2 size={13} strokeWidth={2} aria-hidden="true" />
              <span className={s.audioLabel}>{reel.audioTrack || tr('reels.originalAudio')}</span>
            </div>
          </div>

          <div className={s.scrubberWrap} onClick={(e) => e.stopPropagation()}>
            <input
              type="range"
              min={0}
              max={1000}
              value={progress}
              aria-label={tr('reels.seekLabel')}
              className={s.scrubber}
              onChange={(e) => handleSeek(e.target.value)}
            />
          </div>
        </div>

        <aside className={s.actionRail} aria-label="Reel actions">
          <button
            type="button"
            className={`${s.railBtn} ${liked ? s.railBtnLiked : ''}`}
            aria-label={tr('explore.likesLabel')}
            aria-pressed={liked}
            disabled={isAnonymous}
            onClick={() => onLike(false)}
          >
            <span className={s.railIcon}>
              <Heart size={24} strokeWidth={1.85} fill={liked ? 'currentColor' : 'none'} />
            </span>
            {(!reel.hideLikeCount || isOwner) && (
              <span className={s.railCount}>{formatCompactCount(likeCount)}</span>
            )}
          </button>

          <button
            type="button"
            className={s.railBtn}
            aria-label={tr('reels.commentsTitle')}
            onClick={onOpenComments}
          >
            <span className={s.railIcon}>
              <MessageCircle size={24} strokeWidth={1.85} />
            </span>
            <span className={s.railCount}>{formatCompactCount(commentCount)}</span>
          </button>

          <button
            type="button"
            className={s.railBtn}
            aria-label={tr('feed.shareTitle')}
            disabled={isAnonymous}
            onClick={onOpenShare}
          >
            <span className={s.railIcon}>
              <Send size={22} strokeWidth={1.85} />
            </span>
          </button>

          <button
            type="button"
            className={`${s.railBtn} ${saved ? s.railBtnSaved : ''}`}
            aria-label={saved ? tr('feed.unsave') : tr('feed.save')}
            aria-pressed={saved}
            disabled={isAnonymous}
            onClick={onToggleSave}
          >
            <span className={s.railIcon}>
              <Bookmark size={23} strokeWidth={1.85} fill={saved ? 'currentColor' : 'none'} />
            </span>
          </button>

          <button
            type="button"
            className={s.railBtn}
            aria-label={tr('feed.moreOptions')}
            onClick={onOpenMore}
          >
            <span className={s.railIcon}>
              <MoreHorizontal size={22} strokeWidth={1.85} />
            </span>
          </button>
        </aside>
      </div>
    </section>
  );
}
