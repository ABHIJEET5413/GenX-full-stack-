'use client';

import { Avatar } from '@genx/ui-kit';
import type { IncomingCallSocketEvent } from '../lib/social-types';
import { useLocale } from './app-providers';
import { PhoneEndIcon, PhoneIcon, VideoIcon } from './call-icons';
import s from './call-incoming-banner.module.css';

export function CallIncomingBanner({
  incoming,
  soundBlocked,
  onEnableSound,
  onAccept,
  onDecline,
}: {
  incoming: IncomingCallSocketEvent;
  soundBlocked: boolean;
  onEnableSound: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const { tr } = useLocale();
  const isVideo = incoming.type === 'video' || incoming.mode === 'VIDEO';
  const callerName = incoming.caller.name || incoming.caller.username;

  return (
    <aside
      className={s.banner}
      role="dialog"
      aria-modal="false"
      aria-label={isVideo ? tr('calls.incomingVideo') : tr('calls.incomingAudio')}
    >
      <div className={s.topRow}>
        <div className={s.avatarPulse}>
          <Avatar
            {...(incoming.caller.avatarUrl ? { src: incoming.caller.avatarUrl } : {})}
            name={callerName}
            size="md"
          />
        </div>
        <div className={s.meta}>
          <span className={s.name}>{callerName}</span>
          <span className={s.typeLine}>
            {isVideo ? <VideoIcon width={15} height={15} /> : <PhoneIcon width={15} height={15} />}
            <span>{isVideo ? tr('calls.incomingVideo') : tr('calls.incomingAudio')}</span>
          </span>
        </div>
      </div>

      {soundBlocked && (
        <button type="button" className={s.soundHint} onClick={onEnableSound}>
          🔔 {tr('calls.soundBlocked')}
        </button>
      )}

      <div className={s.actions}>
        <button type="button" className={`${s.actionBtn} ${s.declineBtn}`} onClick={onDecline}>
          <PhoneEndIcon width={17} height={17} />
          <span>{tr('calls.decline')}</span>
        </button>
        <button type="button" className={`${s.actionBtn} ${s.acceptBtn}`} onClick={onAccept}>
          {isVideo ? <VideoIcon width={17} height={17} /> : <PhoneIcon width={17} height={17} />}
          <span>{tr('calls.accept')}</span>
        </button>
      </div>
    </aside>
  );
}
