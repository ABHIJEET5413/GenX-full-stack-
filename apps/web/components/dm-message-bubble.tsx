'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Copy, Forward, Lock, Pencil, Play, Reply, Smile, Sparkles, Trash2 } from 'lucide-react';
import { formatCallDuration, formatDayTimeDivider, parseCallRecord, splitSafeLinks } from '../lib/dm-format';
import { canEditMessage } from '../lib/dm-offline-queue';
import type { DmMessageView, DmPeerSummary } from '../lib/dm-types';
import { useLocale } from './app-providers';
import { PhoneIcon, VideoIcon } from './call-icons';
import { DmWatchInviteCard, parseWatchInviteMeta } from './dm-watch-invite-card';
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
  replyToMessage,
  onReact,
  onUnsend,
  onReply,
  onEdit,
  onForward,
  onCopyToast,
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
  replyToMessage?: DmMessageView | null;
  onReact: (messageId: string, emoji: string) => void;
  onUnsend: (messageId: string) => void;
  onReply?: (msg: DmMessageView) => void;
  onEdit?: (msg: DmMessageView) => void;
  onForward?: (msg: DmMessageView) => void;
  onCopyToast?: () => void;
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
        ? callRec.mode === 'VIDEO' ? tr('calls.missedVideo') : tr('calls.missedVoice')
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
  const isStoryReply = Boolean(
    msg.mediaMeta && typeof msg.mediaMeta.storyId === 'string',
  ) || textValue.startsWith('Replied to story:');
  const reactionCounts = new Map<string, { count: number; mine: boolean }>();
  for (const r of msg.reactions) {
    const prev = reactionCounts.get(r.emoji) ?? { count: 0, mine: false };
    reactionCounts.set(r.emoji, { count: prev.count + 1, mine: prev.mine || r.userId === myUserId });
  }

  const handleCopy = () => {
    if (textValue && typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(textValue).then(() => onCopyToast?.()).catch(() => undefined);
    }
  };

  const editable = Boolean(onEdit && canEditMessage(msg, myUserId));

  return (
    <div id={`dm-msg-${msg.id}`}>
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
          {!msg.unsentAt && replyToMessage && (
            <div className={s.replyQuote}>
              <Reply size={11} strokeWidth={2} style={{ marginRight: 5, verticalAlign: '-1px' }} />
              {replyToMessage.text ?? replyToMessage.body ?? tr('messages.previewAttachment')}
            </div>
          )}

          {!msg.unsentAt && isStoryReply && (
            <div className={s.storyReplyBadge}>
              <Sparkles size={12} strokeWidth={2} />
              <span>{tr('messages.repliedToStory')}</span>
            </div>
          )}

          {msg.unsentAt ? (
            <div className={`${s.bubble} ${s.bubbleUnsent}`}>
              {isMine ? tr('messages.youUnsent') : tr('messages.userUnsent')}
            </div>
          ) : (
            <>
              {msg.type === 'WATCH_INVITE' && (() => {
                const inviteMeta = parseWatchInviteMeta(msg.mediaMeta);
                return inviteMeta ? <DmWatchInviteCard meta={inviteMeta} isMine={isMine} /> : null;
              })()}

              {msg.type === 'POST_SHARE' && (
                !msg.sharedPost || msg.sharedPost.isPrivateRestricted ? (
                  <div className={`${s.sharedCard} ${s.sharedPrivateCard}`}>
                    {msg.sharedPost?.authorUsername && <div className={s.sharedTop}>@{msg.sharedPost.authorUsername}</div>}
                    <div className={s.sharedPrivateBody}>
                      <span className={s.sharedPrivateIcon} aria-hidden="true"><Lock size={18} /></span>
                      <strong className={s.sharedPrivateTitle}>{tr('feed.postUnavailable')}</strong>
                      <span className={s.sharedPrivateDesc}>{tr('feed.postUnavailableDesc')}</span>
                    </div>
                  </div>
                ) : (
                  <Link href={`/p/${msg.sharedPost.id}`} scroll={false} className={s.sharedCard}>
                    <div className={s.sharedTop}>@{msg.sharedPost.authorUsername}</div>
                    {msg.sharedPost.thumbnailUrl && (
                      <div className={s.sharedMediaWrap}>
                        <img src={msg.sharedPost.thumbnailUrl} alt="Shared post" className={s.sharedThumb} loading="lazy" />
                        {(msg.sharedPost.kind === 'REEL' || msg.sharedPost.mediaType === 'VIDEO') && (
                          <span className={s.playBadge}><Play size={12} fill="currentColor" /></span>
                        )}
                      </div>
                    )}
                    {msg.sharedPost.caption && <div className={s.sharedCaption}>{msg.sharedPost.caption}</div>}
                  </Link>
                )
              )}

              {msg.mediaUrls.length > 0 && msg.type === 'AUDIO' && (
                <div className={`${s.bubble} ${isMine ? s.bubbleMine : s.bubblePeer} ${s.audioCard}`}>
                  {msg.mediaUrls[0]?.url && <audio controls preload="metadata" src={msg.mediaUrls[0].url} className={s.audioEl} />}
                  {msg.mediaUrls[0]?.durationMs !== undefined && (
                    <span style={{ fontSize: '0.74rem', opacity: 0.85 }}>
                      {Math.max(1, Math.round(msg.mediaUrls[0].durationMs / 1_000))}s
                    </span>
                  )}
                </div>
              )}

              {msg.mediaUrls.length > 0 && msg.type === 'VIDEO' && (
                msg.mediaUrls.map((att, idx) =>
                  att.url ? <video key={idx} controls preload="metadata" poster={att.posterUrl} src={att.url} className={s.mediaVideo} /> : null,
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

              {textValue && msg.type !== 'WATCH_INVITE' && (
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

              {msg.linkPreviewUrl && msg.linkPreviewTitle && (
                <a href={msg.linkPreviewUrl} target="_blank" rel="noopener noreferrer" className={s.linkPreviewBox}>
                  <strong>{msg.linkPreviewTitle}</strong>
                  {msg.linkPreviewDescription && <span className={s.linkPreviewUrl}>{msg.linkPreviewDescription}</span>}
                </a>
              )}
            </>
          )}

          {!msg.unsentAt && msg.editedAt && <span className={s.editedNote}>{tr('messages.editedLabel')}</span>}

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
              <button type="button" className={s.actBtn} aria-label={tr('messages.reactLabel')} onClick={() => setShowReactBar((v) => !v)}>
                <Smile size={12} strokeWidth={2} />
              </button>
              {onReply && (
                <button type="button" className={s.actBtn} aria-label={tr('messages.reply')} onClick={() => onReply(msg)}>
                  <Reply size={12} strokeWidth={2} />
                </button>
              )}
              {textValue && msg.type !== 'WATCH_INVITE' && (
                <button type="button" className={s.actBtn} aria-label={tr('messages.copyText')} onClick={handleCopy}>
                  <Copy size={12} strokeWidth={2} />
                </button>
              )}
              {onForward && (
                <button type="button" className={s.actBtn} aria-label={tr('messages.forward')} onClick={() => onForward(msg)}>
                  <Forward size={12} strokeWidth={2} />
                </button>
              )}
              {editable && (
                <button type="button" className={s.actBtn} aria-label={tr('messages.edit')} onClick={() => onEdit?.(msg)}>
                  <Pencil size={12} strokeWidth={2} />
                </button>
              )}
              {isMine && (
                <button type="button" className={s.actBtn} aria-label={tr('messages.unsend')} onClick={() => onUnsend(msg.id)}>
                  <Trash2 size={12} strokeWidth={2} />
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
                  onClick={() => { onReact(msg.id, emoji); setShowReactBar(false); }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {msg.deliveryState === 'sending' && <span className={s.deliveryNote}>{tr('messages.sendingLabel')}</span>}
          {msg.deliveryState === 'failed' && onRetry && (
            <button type="button" className={s.failedBtn} onClick={() => onRetry(msg)}>{tr('messages.failedRetry')}</button>
          )}
        </div>
      </div>
    </div>
  );
}
