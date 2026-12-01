'use client';

import { useState } from 'react';
import { Copy, Globe, Link2, Lock, RotateCcw, Trash2, UserPlus, Users } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import {
  watchApi,
  type WatchControlPolicy,
  type WatchPartyStateDto,
  type WatchRoomPrivacy,
  type WatchRoomTheme,
  type WatchVoicePolicy,
} from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import s from './watch-sidebar-panel.module.css';

export function WatchSidebarSettings({
  party,
  isHost,
  isMod,
  onPartyUpdated,
  onOpenInvite,
  onEndRoomForAll,
}: {
  party: WatchPartyStateDto;
  isHost: boolean;
  isMod: boolean;
  onPartyUpdated: (party: WatchPartyStateDto) => void;
  onOpenInvite: () => void;
  onEndRoomForAll: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [evictOnTighten, setEvictOnTighten] = useState(false);
  const isStaff = isHost || isMod;

  const updateRoom = async (patch: Parameters<typeof watchApi.updateSettings>[1]) => {
    try {
      const updated = await watchApi.updateSettings(party.id, patch);
      onPartyUpdated(updated);
      addToast('success', 'Room updated.');
    } catch {
      addToast('error', 'Could not update room settings.');
    }
  };

  const shareUrl =
    typeof window !== 'undefined' && party.shareCode
      ? `${window.location.origin}/watch?room=${encodeURIComponent(party.id)}&code=${encodeURIComponent(party.shareCode)}`
      : null;

  const copyShareLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard?.writeText(shareUrl).catch(() => undefined);
    addToast('success', tr('messages.copiedToast'));
  };

  return (
    <div className={s.body} data-testid="watch-settings-panel">
      {/* Privacy switcher */}
      <div className={s.settingGroup}>
        <span className={s.settingLabel}>{tr('watch.privacyLabel')}</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {([
            ['PRIVATE', Lock, tr('watch.privacyPrivate')],
            ['FRIENDS', Users, tr('watch.privacyFriends')],
            ['PUBLIC', Globe, tr('watch.privacyPublic')],
          ] as const).map(([val, Icon, label]) => (
            <button
              key={val}
              type="button"
              disabled={!isHost}
              className={`${s.miniBtn} ${party.privacy === val ? s.miniBtnActive : ''}`}
              style={{ justifyContent: 'center', height: 32 }}
              onClick={() => void updateRoom({ privacy: val as WatchRoomPrivacy, evictUnauthorized: evictOnTighten })}
              data-testid={`watch-set-privacy-${val}`}
            >
              <Icon size={12} /> {label}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '0.7rem', color: 'rgba(226,232,240,0.65)', lineHeight: 1.4 }}>
          {party.privacy === 'PRIVATE'
            ? tr('watch.privacyPrivateDesc')
            : party.privacy === 'FRIENDS'
              ? tr('watch.privacyFriendsDesc')
              : tr('watch.privacyPublicDesc')}
        </span>
        {isHost && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.73rem', color: 'rgba(226,232,240,0.78)' }}>
            <input type="checkbox" checked={evictOnTighten} onChange={(e) => setEvictOnTighten(e.target.checked)} data-testid="watch-evict-toggle" />
            <span>{tr('watch.evictUnauthorizedLabel')}</span>
          </label>
        )}
      </div>

      {/* Invite & revocable share link */}
      {isStaff && (
        <div className={s.settingGroup}>
          <span className={s.settingLabel}>{tr('watch.inviteAndLinkLabel')}</span>
          <button type="button" className={s.primaryBtn} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={onOpenInvite}>
            <UserPlus size={14} /> {tr('watch.inviteFriends')}
          </button>
          {isHost && (
            shareUrl ? (
              <div style={{ display: 'grid', gap: 6 }}>
                <input readOnly value={shareUrl} className={s.input} style={{ height: 32, fontSize: '0.73rem' }} data-testid="watch-share-link-input" />
                <div style={{ display: 'flex', gap: 5 }}>
                  <button type="button" className={s.miniBtn} onClick={() => void copyShareLink()}><Copy size={11} /> Copy</button>
                  <button type="button" className={s.miniBtn} onClick={() => void updateRoom({ rotateShareCode: true })}><RotateCcw size={11} /> Rotate</button>
                  <button type="button" className={`${s.miniBtn} ${s.dangerBtn}`} onClick={() => void updateRoom({ revokeShareCode: true })} data-testid="watch-revoke-link-btn">Revoke</button>
                </div>
              </div>
            ) : (
              <button type="button" className={s.miniBtn} style={{ height: 32, justifyContent: 'center' }} onClick={() => void updateRoom({ rotateShareCode: true })} data-testid="watch-gen-link-btn">
                <Link2 size={12} /> {tr('watch.generateJoinLink')}
              </button>
            )
          )}
        </div>
      )}

      {/* Playback & Voice permissions */}
      <div className={s.settingGroup}>
        <span className={s.settingLabel}>{tr('watch.controlPolicyLabel')}</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {(['HOST_ONLY', 'EVERYONE'] as const).map((pol) => (
            <button
              key={pol}
              type="button"
              disabled={!isHost}
              className={`${s.miniBtn} ${party.controlPolicy === pol ? s.miniBtnActive : ''}`}
              style={{ justifyContent: 'center', height: 31 }}
              onClick={() => void updateRoom({ controlPolicy: pol as WatchControlPolicy })}
            >
              {pol === 'HOST_ONLY' ? tr('watch.controlHostOnly') : tr('watch.controlEveryone')}
            </button>
          ))}
        </div>

        <span className={s.settingLabel} style={{ marginTop: 4 }}>{tr('watch.voicePolicyLabel')}</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
          {([
            ['STAGE_APPROVAL', tr('watch.voiceStage')],
            ['OPEN', tr('watch.voiceOpen')],
            ['HOST_MOD_ONLY', tr('watch.voiceHostMod')],
          ] as const).map(([vp, label]) => (
            <button
              key={vp}
              type="button"
              disabled={!isHost}
              className={`${s.miniBtn} ${party.voicePolicy === vp ? s.miniBtnActive : ''}`}
              style={{ justifyContent: 'center', height: 30, fontSize: '0.67rem' }}
              onClick={() => void updateRoom({ voicePolicy: vp as WatchVoicePolicy })}
              data-testid={`watch-voice-policy-${vp}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Ambience */}
      <div className={s.settingGroup}>
        <span className={s.settingLabel}>{tr('watch.themeLabel')}</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {(['MIDNIGHT', 'CINEMA', 'SUNSET', 'LOFI'] as const).map((th) => (
            <button
              key={th}
              type="button"
              disabled={!isStaff}
              className={`${s.miniBtn} ${party.theme === th ? s.miniBtnActive : ''}`}
              style={{ justifyContent: 'center', height: 30 }}
              onClick={() => void updateRoom({ theme: th as WatchRoomTheme })}
            >
              {th}
            </button>
          ))}
        </div>
      </div>

      {/* Safety & Moderation (Host & Moderators) */}
      {isStaff && (
        <div className={s.settingGroup} data-testid="watch-moderation-settings">
          <span className={s.settingLabel}>{tr('watch.moderationTitle')}</span>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
            <span>{tr('watch.lockRoom')}</span>
            <input type="checkbox" checked={party.locked} onChange={(e) => void updateRoom({ locked: e.target.checked })} data-testid="watch-lock-toggle" />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
            <span>{tr('watch.chatFilterLabel')}</span>
            <input type="checkbox" checked={party.chatFilterEnabled} onChange={(e) => void updateRoom({ chatFilterEnabled: e.target.checked })} data-testid="watch-filter-toggle" />
          </label>

          <div style={{ display: 'grid', gap: 5 }}>
            <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.75)' }}>{tr('watch.slowModeLabel')}</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
              {[0, 5, 15, 30].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`${s.miniBtn} ${party.slowModeSec === sec ? s.miniBtnActive : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => void updateRoom({ slowModeSec: sec })}
                  data-testid={`watch-slowmode-${sec}`}
                >
                  {sec === 0 ? 'Off' : `${sec}s`}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={s.miniBtn}
            style={{ height: 34, justifyContent: 'center' }}
            onClick={() =>
              void watchApi
                .moderateMember(party.id, { action: 'CLEAR_CHAT' })
                .then((res) => { onPartyUpdated(res.party); addToast('info', 'Chat cleared.'); })
                .catch(() => addToast('error', 'Could not clear chat.'))
            }
            data-testid="watch-clear-chat-btn"
          >
            <Trash2 size={12} /> {tr('watch.clearChatBtn')}
          </button>

          {isHost && (
            <button
              type="button"
              className={`${s.miniBtn} ${s.dangerBtn}`}
              style={{ height: 36, fontSize: '0.78rem', justifyContent: 'center' }}
              onClick={onEndRoomForAll}
              data-testid="watch-end-room-btn"
            >
              {tr('watch.endRoomForAll')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
