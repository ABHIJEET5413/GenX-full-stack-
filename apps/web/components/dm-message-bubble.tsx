'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatCallDuration, formatDayTimeDivider, parseCallRecord, splitSafeLinks } from '../lib/dm-format';
import type { DmMessageView, DmPeerSummary } from '../lib/dm-types';
import { useLocale } from './app-providers';
import { PhoneIcon, VideoIcon } from './call-icons';
import s from './dm-message-bubble.module.css';

const QUICK_REACTIONS = ['❤️', '😂', '😮', '😢', '🙏', '👍'];

export function DmMessageBubble({
  msg,
  isMine,
  showAvatar,
  showTimeDivider,
  isGroupEnd,
  peer,
  myUserId,
  onReact,
  onUnsend,
  onRetry,
  onOpenImage,
  onCallBack,
}: {
  msg: DmMessageView;
  isMine: boolean;
  showAvatar: boolean;
  showTimeDivider: boolean;
  isGroupEnd: boolean;
  peer: DmPeerSummary;
  myUserId: string;
  onReact: (messageId: string, emoji: string) => void;
  onUnsend: (messageId: string) => void;
  onRetry?: (msg: DmMessageView) => void;
  onOpenImage: (url: string) => void;
  onCallBack?: (mode: 'AUDIO' | 'VIDEO') => void;
}) {
  const { tr } = useLocale();
  const [showReactBar, setShowReactBar] = useState(false);

  if (msg.type === 'SYSTEM') {
    const callRec = parseCallRecord(msg.body ?? msg.text, msg.mediaMeta);
    if (callRec) {
      const missed = callRec.endReason === 'MISSED' || callRec.endReason === 'CANCELED';
      const label = missed
        ? callRec.mode === 'VIDEO'
          ? tr('calls.missedVideo')
          : tr('calls.missedVoice')
        : callRec.endReason === 'DECLINED'
          ? tr('calls.declinedCall')
          : `${callRec.mode === 'VIDEO' ? tr('calls.videoCall') : tr('calls.voiceCall')}${callRec.durationSec > 0 ? ` · ${formatCallDuration(callRec.durationSec)}` : ''}`;
      return (
        <>
          {showTimeDivider && <div className={s.timeDivider}>{formatDayTimeDivider(msg.createdAt)}</div>}
          <div className={s.callRecordPill}>
            <span className={`${s.callRecordIcon} ${missed ? s.callRecordMissed : ''}`}>
              {callRec.mode === 'VIDEO' ? <VideoIcon width={15} height={15} /> : <PhoneIcon width={15} height={15} />}
            </span>
            <span>{label}</span>
            {onCallBack && (
              <button type="button" className={s.callBackBtn} onClick={() => onCallBack(callRec.mode)}>
                {tr('calls.callBack')}
              </button>
            )}
          </div>
        </>
      );
    }
    return (
      <>
        {showTimeDivider && <div className={s.timeDivider}>{formatDayTimeDivider(msg.createdAt)}</div>}
        <div className={s.systemPill}>{msg.text ?? tr('messages.acceptedSystem')}</div>
      </>
    );
  }

  const textValue = msg.text ?? msg.body ?? '';
  const reactionCounts = new Map<string, { count: number; mine: boolean }>();
  for (const r of msg.reactions) {
    const prev = reactionCounts.get(r.emoji) ?? { count: 0, mine: false };
    reactionCounts.set(r.emoji, { count: prev.count + 1, mine: prev.mine || r.userId === myUserId });
  }

  const handleCopy = () => {
    if (textValue && typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(textValue).catch(() => undefined);
    }
  };

  return (
    <>
      {showTimeDivider && <div className={s.timeDivider}>{formatDayTimeDivider(msg.createdAt)}</div>}

      <div className={`${s.row} ${isMine ? s.rowMine : ''} ${isGroupEnd ? s.rowGroupEnd : ''}`}>
        {!isMine && (
          <div className={s.avatarSlot}>
            {showAvatar && (
              peer.avatarUrl ? (
                <img src={peer.avatarUrl} alt={peer.name || peer.username} className={s.miniAvatar} loading="lazy" />
              ) : (
                <span className={s.miniAvatar}>{(peer.name || peer.username).slice(0, 1).toUpperCase()}</span>
              )
            )}
          </div>
        )}

        <div className={`${s.bubbleCol} ${isMine ? s.bubbleColMine : ''}`}>
          {msg.unsentAt ? (
            <div className={`${s.bubble} ${s.bubbleUnsent}`}>
              {isMine ? tr('messages.youUnsent') : tr('messages.userUnsent')}
            </div>
          ) : (
            <>
              {msg.type === 'POST_SHARE' && msg.sharedPost && (
                msg.sharedPost.isPrivateRestricted ? (
                  <Link href={`/u/${msg.sharedPost.authorUsername}`} className={`${s.sharedCard} ${s.sharedPrivateCard}`}>
                    <div className={s.sharedTop}>@{msg.sharedPost.authorUsername}</div>
                    <div className={s.sharedPrivateBody}>
                      <span className={s.sharedPrivateIcon} aria-hidden="true">🔒</span>
                      <strong className={s.sharedPrivateTitle}>{tr('messages.privatePostTitle')}</strong>
                      <span className={s.sharedPrivateDesc}>
                        {tr('messages.privatePostDesc').replace('{username}', msg.sharedPost.authorUsername)}
                      </span>
                    </div>
                  </Link>
                ) : (
                  <Link href={`/post/${msg.sharedPost.id}`} className={s.sharedCard}>
                    <div className={s.sharedTop}>@{msg.sharedPost.authorUsername}</div>
                    {msg.sharedPost.thumbnailUrl && (
                      <div className={s.sharedMediaWrap}>
                        <img src={msg.sharedPost.thumbnailUrl} alt="Shared post" className={s.sharedThumb} loading="lazy" />
                        {(msg.sharedPost.kind === 'REEL' || msg.sharedPost.mediaType === 'VIDEO') && (
                          <span className={s.playBadge}>▶</span>
                        )}
                      </div>
                    )}
                    {msg.sharedPost.caption && <div className={s.sharedCaption}>{msg.sharedPost.caption}</div>}
                  </Link>
                )
              )}

              {msg.mediaUrls.length > 0 && msg.type === 'AUDIO' && (
                <div className={`${s.bubble} ${isMine ? s.bubbleMine : s.bubblePeer} ${s.audioCard}`}>
                  {msg.mediaUrls[0]?.url && (
                    <audio controls preload="metadata" src={msg.mediaUrls[0].url} className={s.audioEl} />
                  )}
                  {msg.mediaUrls[0]?.durationMs !== undefined && (
                    <span style={{ fontSize: '0.74rem', opacity: 0.85 }}>
                      {Math.max(1, Math.round(msg.mediaUrls[0].durationMs / 1_000))}s
                    </span>
                  )}
                </div>
              )}

              {msg.mediaUrls.length > 0 && msg.type === 'VIDEO' && (
                msg.mediaUrls.map((att, idx) =>
                  att.url ? (
                    <video key={idx} controls preload="metadata" poster={att.posterUrl} src={att.url} className={s.mediaVideo} />
                  ) : null,
                )
              )}

              {msg.mediaUrls.length > 0 && (msg.type === 'IMAGE' || msg.type === 'GIF') && (
                <div className={`${s.mediaGrid} ${msg.mediaUrls.length > 1 ? s.mediaGridMulti : ''}`}>
                  {msg.mediaUrls.map((att, idx) =>
                    att.url ? (
                      <button key={idx} type="button" className={s.imgBtn} onClick={() => onOpenImage(att.url!)}>
                        <img src={att.url} alt="Attachment" className={s.mediaImg} loading="lazy" />
                      </button>
                    ) : null,
                  )}
                </div>
              )}

              {textValue && (
                <div className={`${s.bubble} ${isMine ? s.bubbleMine : s.bubblePeer}`}>
                  {splitSafeLinks(textValue).map((seg, i) =>
                    seg.type === 'link' ? (
                      <a key={i} href={seg.href} target="_blank" rel="noopener noreferrer" className={s.linkText}>
                        {seg.value}
                      </a>
                    ) : (
                      <span key={i}>{seg.value}</span>
                    ),
                  )}
                </div>
              )}
            </>
          )}

          {reactionCounts.size > 0 && !msg.unsentAt && (
            <div className={s.reactionsRow}>
              {Array.from(reactionCounts.entries()).map(([emoji, info]) => (
                <button
                  key={emoji}
                  type="button"
                  className={`${s.reactionPill} ${info.mine ? s.reactionMine : ''}`}
                  onClick={() => onReact(msg.id, emoji)}
                >
                  {emoji} {info.count > 1 ? info.count : ''}
                </button>
              ))}
            </div>
          )}

          {!msg.unsentAt && msg.deliveryState !== 'sending' && msg.deliveryState !== 'failed' && (
            <div className={`${s.actionsBar} ${showReactBar ? s.actionsVisible : ''}`}>
              <button type="button" className={s.actBtn} onClick={() => setShowReactBar((v) => !v)}>
                ☺ {tr('messages.reactLabel')}
              </button>
              {textValue && (
                <button type="button" className={s.actBtn} onClick={handleCopy}>
                  {tr('messages.copyText')}
                </button>
              )}
              {isMine && (
                <button type="button" className={s.actBtn} onClick={() => onUnsend(msg.id)}>
                  {tr('messages.unsend')}
                </button>
              )}
            </div>
          )}

          {showReactBar && !msg.unsentAt && (
            <div className={s.reactPicker}>
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className={s.reactOption}
                  onClick={() => {
                    onReact(msg.id, emoji);
                    setShowReactBar(false);
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {msg.deliveryState === 'sending' && <span className={s.deliveryNote}>{tr('messages.sendingLabel')}</span>}
          {msg.deliveryState === 'failed' && onRetry && (
            <button type="button" className={s.failedBtn} onClick={() => onRetry(msg)}>
              {tr('messages.failedRetry')}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
