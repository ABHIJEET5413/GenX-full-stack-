'use client';

import { Check, Crown, Hand, Mic, MicOff, Shield, Video, VideoOff, Volume2, VolumeX } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { socialApi } from '../../lib/social-api';
import { watchApi, type WatchModerationAction, type WatchPartyStateDto } from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import s from './watch-sidebar-panel.module.css';

export function WatchSidebarPeople({
  party,
  myUserId,
  isHost,
  isMod,
  speakingUserIds,
  localMutedIds,
  perUserVolume,
  onToggleLocalMute,
  onSetUserVolume,
  onPartyUpdated,
}: {
  party: WatchPartyStateDto;
  myUserId: string;
  isHost: boolean;
  isMod: boolean;
  speakingUserIds: string[];
  localMutedIds: string[];
  perUserVolume: Record<string, number>;
  onToggleLocalMute: (uid: string) => void;
  onSetUserVolume: (uid: string, v: number) => void;
  onPartyUpdated: (party: WatchPartyStateDto) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const speakingSet = new Set(speakingUserIds);
  const localMutedSet = new Set(localMutedIds);
  const isStaff = isHost || isMod;

  const activeMembers = party.members.filter((m) => m.active);
  const raisedHands = activeMembers.filter((m) => m.handRaised && !m.canSpeak && m.role === 'GUEST');

  const handleModerate = async (targetUserId: string, action: WatchModerationAction) => {
    try {
      const res = await watchApi.moderateMember(party.id, { targetUserId, action });
      onPartyUpdated(res.party);
    } catch {
      addToast('error', 'Moderation action failed.');
    }
  };

  const handleReport = async (targetUserId: string) => {
    try {
      await socialApi.reportContent({
        targetType: 'USER',
        targetId: targetUserId,
        category: 'HARASSMENT',
        details: `Reported inside Watch Together room ${party.id}`,
      });
      addToast('success', 'Report submitted for safety review.');
    } catch {
      addToast('error', 'Could not submit report.');
    }
  };

  const handleBlock = async (targetUserId: string) => {
    try {
      await socialApi.block(targetUserId);
      if (isStaff) {
        await watchApi.moderateMember(party.id, { targetUserId, action: 'BAN' }).then((r) => onPartyUpdated(r.party)).catch(() => undefined);
      }
      addToast('success', 'User blocked.');
    } catch {
      addToast('error', 'Could not block user.');
    }
  };

  return (
    <div className={s.body} data-testid="watch-people-list">
      {isStaff && raisedHands.length > 0 && (
        <div className={s.settingGroup} data-testid="watch-raised-hands-queue">
          <span className={s.sectionBanner}>
            <Hand size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            {tr('watch.raisedHandsTitle')} ({raisedHands.length})
          </span>
          {raisedHands.map((m) => (
            <div key={m.userId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{m.displayName || m.username}</span>
              <div style={{ display: 'flex', gap: 5 }}>
                <button
                  type="button"
                  className={`${s.miniBtn} ${s.miniBtnActive}`}
                  onClick={() => void handleModerate(m.userId, 'APPROVE_SPEAKER')}
                  data-testid={`watch-approve-speaker-${m.userId}`}
                >
                  <Check size={12} /> {tr('watch.approveSpeaker')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeMembers.map((m) => {
        const isSelf = m.userId === myUserId;
        const speaking = speakingSet.has(m.userId);
        const locallyMuted = localMutedSet.has(m.userId);
        const vol = perUserVolume[m.userId] ?? 1;
        const canModerateTarget =
          !isSelf && m.role !== 'HOST' && (isHost || (isMod && m.role !== 'MODERATOR'));

        return (
          <div key={m.userId} className={s.memberCard} data-testid={`watch-member-${m.userId}`} data-member-role={m.role}>
            <div className={s.memberTop}>
              {m.avatarUrl ? (
                <img src={m.avatarUrl} alt={m.displayName} className={s.avatar} />
              ) : (
                <span className={s.avatar}>{(m.displayName || m.username).slice(0, 1).toUpperCase()}</span>
              )}
              <span className={s.memberName}>{m.displayName || m.username}{isSelf ? ' (You)' : ''}</span>
              {m.role === 'HOST' && (
                <span className={`${s.roleBadge} ${s.hostTag}`}><Crown size={10} /> {tr('watch.hostBadge')}</span>
              )}
              {m.role === 'MODERATOR' && (
                <span className={`${s.roleBadge} ${s.modTag}`}><Shield size={10} /> {tr('watch.modBadge')}</span>
              )}
              {m.isViewOnly && <span className={s.roleBadge} style={{ background: 'rgba(255,255,255,0.08)' }}>Guest</span>}
              {speaking && <span className={`${s.roleBadge} ${s.speakTag}`}>{tr('watch.speakingBadge')}</span>}
              {m.micEnabled ? <Mic size={13} color="#34d399" /> : <MicOff size={13} color="rgba(255,255,255,0.36)" />}
              {m.camEnabled ? <Video size={13} color="#818cf8" /> : <VideoOff size={13} color="rgba(255,255,255,0.36)" />}
            </div>

            {!isSelf && (
              <>
                <div className={s.actionRow}>
                  <button
                    type="button"
                    className={`${s.miniBtn} ${locallyMuted ? s.miniBtnActive : ''}`}
                    onClick={() => onToggleLocalMute(m.userId)}
                    data-testid={`watch-local-mute-${m.userId}`}
                  >
                    {locallyMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    {locallyMuted ? tr('watch.unmuteForMe') : tr('watch.muteForMe')}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={locallyMuted ? 0 : Math.round(vol * 100)}
                    onChange={(e) => onSetUserVolume(m.userId, Number(e.target.value) / 100)}
                    style={{ width: 72, accentColor: '#34d399' }}
                    aria-label={`Volume for ${m.displayName}`}
                  />
                </div>

                <div className={s.actionRow}>
                  {canModerateTarget && m.micEnabled && (
                    <button type="button" className={s.miniBtn} onClick={() => void handleModerate(m.userId, 'MUTE_VOICE')} data-testid={`watch-mod-mute-${m.userId}`}>
                      {tr('watch.muteVoice')}
                    </button>
                  )}
                  {canModerateTarget && party.voicePolicy === 'STAGE_APPROVAL' && !m.isViewOnly && (
                    <button
                      type="button"
                      className={s.miniBtn}
                      onClick={() => void handleModerate(m.userId, m.canSpeak ? 'REVOKE_SPEAKER' : 'APPROVE_SPEAKER')}
                      data-testid={`watch-mod-stage-${m.userId}`}
                    >
                      {m.canSpeak ? tr('watch.revokeSpeaker') : tr('watch.approveSpeaker')}
                    </button>
                  )}
                  {isHost && !m.isViewOnly && (
                    <button
                      type="button"
                      className={s.miniBtn}
                      onClick={() => void handleModerate(m.userId, m.role === 'MODERATOR' ? 'DEMOTE_MOD' : 'PROMOTE_MOD')}
                      data-testid={`watch-mod-role-${m.userId}`}
                    >
                      {m.role === 'MODERATOR' ? tr('watch.demoteMod') : tr('watch.promoteMod')}
                    </button>
                  )}
                  {isHost && !m.isViewOnly && (
                    <button type="button" className={s.miniBtn} onClick={() => void handleModerate(m.userId, 'TRANSFER_HOST')}>
                      {tr('watch.transferHost')}
                    </button>
                  )}
                  {canModerateTarget && (
                    <>
                      <button type="button" className={s.miniBtn} onClick={() => void handleModerate(m.userId, 'MUTE_CHAT')}>
                        {tr('watch.muteChat')}
                      </button>
                      <button type="button" className={`${s.miniBtn} ${s.dangerBtn}`} onClick={() => void handleModerate(m.userId, 'KICK')} data-testid={`watch-mod-kick-${m.userId}`}>
                        {tr('watch.kickMember')}
                      </button>
                      <button type="button" className={`${s.miniBtn} ${s.dangerBtn}`} onClick={() => void handleModerate(m.userId, 'BAN')} data-testid={`watch-mod-ban-${m.userId}`}>
                        {tr('watch.banMember')}
                      </button>
                    </>
                  )}
                  <button type="button" className={s.miniBtn} onClick={() => void handleReport(m.userId)}>
                    {tr('watch.reportUser')}
                  </button>
                  <button type="button" className={`${s.miniBtn} ${s.dangerBtn}`} onClick={() => void handleBlock(m.userId)}>
                    {tr('watch.blockUser')}
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
