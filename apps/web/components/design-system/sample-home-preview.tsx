'use client';

import { useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Compass,
  Copy,
  Flag,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  PlusSquare,
  Search,
  Send,
  User,
  UserX,
} from 'lucide-react';
import { ActionMenu, Avatar, Button, IconButton, MediaViewer, Sheet, useToast } from '@genx/ui-kit';
import { EditorialArtwork } from './editorial-art';
import s from './sample-home-preview.module.css';

const STORIES = [
  { id: 'you', name: 'Your story', ring: 'none' as const, add: true },
  { id: 'mira', name: 'mira.atelier', ring: 'unseen' as const, add: false },
  { id: 'zara', name: 'zaramalik', ring: 'close-friends' as const, add: false },
  { id: 'arjun', name: 'arjun.film', ring: 'unseen' as const, add: false },
  { id: 'noah', name: 'noah.v', ring: 'seen' as const, add: false },
  { id: 'sana', name: 'sana.studio', ring: 'seen' as const, add: false },
];

const SUGGESTED = [
  { id: 's1', handle: 'kaia.archive', note: 'Followed by mira.atelier + 3' },
  { id: 's2', handle: 'tokyo.frame', note: 'New to GenX' },
  { id: 's3', handle: 'devon.mono', note: 'Followed by zara.malik' },
  { id: 's4', handle: 'atelier.sol', note: 'Suggested for you' },
];

export function SampleHomePreview() {
  const { addToast } = useToast();
  const [feedMode, setFeedMode] = useState<'following' | 'foryou'>('following');
  const [newPillVisible, setNewPillVisible] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({ p1: false, p2: true });
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({ p1: false, p2: false });
  const [followed, setFollowed] = useState<Record<string, boolean>>({});
  const [commentDraft, setCommentDraft] = useState('');
  const [commentsList, setCommentsList] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleLike = (id: string) => setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  const toggleSave = (id: string) => setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const navItems = [
    { id: 'home', label: 'Home', Icon: Home, active: true },
    { id: 'search', label: 'Search', Icon: Search },
    { id: 'explore', label: 'Explore', Icon: Compass },
    { id: 'reels', label: 'Reels', Icon: Clapperboard },
    { id: 'messages', label: 'Messages', Icon: Send, badge: 3 },
    { id: 'notifications', label: 'Notifications', Icon: Heart, badge: 5 },
    { id: 'create', label: 'Create', Icon: PlusSquare },
    { id: 'profile', label: 'Profile', Icon: User },
  ];

  return (
    <div className={s['shell']}>
      <aside className={s['sidebar']} aria-label="Sample GenX navigation">
        <div>
          <a href="#preview-top" className={s['brandLink']} onClick={(e) => e.preventDefault()}>
            <span className={s['brandFull']}>GenX<span style={{ color: 'var(--accent)' }}>.</span></span>
            <span className={s['brandMark']}>G<span style={{ color: 'var(--accent)' }}>.</span></span>
          </a>
          <nav className={s['navList']} aria-label="Primary navigation">
            {navItems.map(({ id, label, Icon, active, badge }) => (
              <button
                key={id}
                type="button"
                className={`${s['navItem']} ${active ? s['navItemActive'] : ''}`}
                onClick={() => addToast('info', `Preview nav: ${label}`)}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.75} />
                <span className={s['navLabel']}>{label}</span>
                {badge !== undefined && <span className={s['navBadge']}>{badge}</span>}
              </button>
            ))}
          </nav>
        </div>
        <div className={s['navLabel']} style={{ padding: '0 12px', fontSize: '0.75rem', color: 'var(--muted)' }}>
          7 sections · Zero clutter
        </div>
      </aside>

      <main className={s['main']} id="preview-top">
        <div className={s['feedCol']}>
          <div className={s['storiesBar']} aria-label="Stories tray">
            {STORIES.map((st) => (
              <button
                key={st.id}
                type="button"
                className={s['storyBtn']}
                onClick={() => addToast('info', st.add ? 'Open Story Composer' : `Open @${st.name}'s story`)}
              >
                <Avatar name={st.name} size="lg" ring={st.ring} showAddBadge={st.add} />
                <span className={s['storyName']}>{st.name}</span>
              </button>
            ))}
          </div>

          <div className={s['feedModeRow']}>
            <div className={s['modeTabs']} role="tablist" aria-label="Feed mode">
              <button
                type="button"
                role="tab"
                aria-selected={feedMode === 'following'}
                className={`${s['modeTab']} ${feedMode === 'following' ? s['modeTabActive'] : ''}`}
                onClick={() => setFeedMode('following')}
              >
                Following
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={feedMode === 'foryou'}
                className={`${s['modeTab']} ${feedMode === 'foryou' ? s['modeTabActive'] : ''}`}
                onClick={() => setFeedMode('foryou')}
              >
                For you
              </button>
            </div>
            {newPillVisible && (
              <button
                type="button"
                className={s['newPill']}
                onClick={() => {
                  setNewPillVisible(false);
                  addToast('success', 'Feed refreshed');
                }}
              >
                ↑ 3 new posts
              </button>
            )}
          </div>

          <article className={s['post']}>
            <div className={s['postHeader']}>
              <div className={s['postAuthor']}>
                <Avatar name="Mira Chen" size="sm" ring="unseen" />
                <div className={s['authorMeta']}>
                  <div className={s['authorRow']}>
                    <span>mira.atelier</span>
                    <BadgeCheck size={15} color="var(--accent)" aria-label="Verified" />
                    <span style={{ color: 'var(--muted)', fontWeight: 400 }}>· 42m</span>
                  </div>
                  <div className={s['subLine']}>
                    <MapPin size={12} aria-hidden="true" />
                    <span>Kyoto, Japan</span>
                  </div>
                </div>
              </div>
              <IconButton label="More options" onClick={() => setMenuOpen(true)}>
                <MoreHorizontal size={19} />
              </IconButton>
            </div>

            <MediaViewer
              aspectRatio="4 / 5"
              onDoubleTapLike={() => setLikedIds((prev) => ({ ...prev, p1: true }))}
              items={[
                { id: 'k1', type: 'image', render: () => <EditorialArtwork variant="kyoto-1" /> },
                { id: 'k2', type: 'image', render: () => <EditorialArtwork variant="kyoto-2" /> },
                { id: 'k3', type: 'image', render: () => <EditorialArtwork variant="kyoto-3" /> },
              ]}
            />

            <div className={s['actionsRow']}>
              <div className={s['actionsLeft']}>
                <IconButton label="Like post" active={Boolean(likedIds.p1)} onClick={() => toggleLike('p1')}>
                  <Heart size={22} fill={likedIds.p1 ? 'currentColor' : 'none'} />
                </IconButton>
                <IconButton label="Comment" onClick={() => addToast('info', 'Open Post Viewer')}>
                  <MessageCircle size={22} />
                </IconButton>
                <IconButton label="Share to chat" onClick={() => addToast('info', 'Open Share modal')}>
                  <Send size={22} />
                </IconButton>
              </div>
              <IconButton label="Save post" active={Boolean(savedIds.p1)} onClick={() => toggleSave('p1')}>
                <Bookmark size={22} fill={savedIds.p1 ? 'currentColor' : 'none'} />
              </IconButton>
            </div>

            <p className={s['likesText']}>{(1284 + (likedIds.p1 ? 1 : 0)).toLocaleString()} likes</p>
            <p className={s['caption']}>
              <strong>mira.atelier</strong>
              Golden hour reflections before the rain cleared out the alleyways. <span className={s['tag']}>#kyoto #35mm</span> <span className={s['tag']}>@arjun.film</span>
            </p>
            <button type="button" className={s['commentLink']} onClick={() => addToast('info', 'View all 184 comments')}>
              View all {184 + commentsList.length} comments
            </button>
            {commentsList.map((text, idx) => (
              <p key={idx} className={s['caption']} style={{ margin: 0 }}>
                <strong>abhijeet.studio</strong>
                {text}
              </p>
            ))}
            <form
              className={s['inlineComment']}
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentDraft.trim()) return;
                setCommentsList((prev) => [...prev, commentDraft.trim()]);
                setCommentDraft('');
              }}
            >
              <input
                className={s['inlineInput']}
                placeholder="Add a comment…"
                aria-label="Add a comment"
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
              />
              {commentDraft.trim() && <button type="submit" className={s['postBtn']}>Post</button>}
            </form>
          </article>

          <article className={s['post']}>
            <div className={s['postHeader']}>
              <div className={s['postAuthor']}>
                <Avatar name="Zara Malik" size="sm" ring="close-friends" />
                <div className={s['authorMeta']}>
                  <div className={s['authorRow']}>
                    <span>zaramalik</span>
                    <span style={{ color: 'var(--muted)', fontWeight: 400 }}>· 3h</span>
                  </div>
                  <div className={s['subLine']}><span>Tokyo Gallery</span></div>
                </div>
              </div>
              <IconButton label="More options" onClick={() => setMenuOpen(true)}>
                <MoreHorizontal size={19} />
              </IconButton>
            </div>
            <MediaViewer
              aspectRatio="4 / 5"
              onDoubleTapLike={() => setLikedIds((prev) => ({ ...prev, p2: true }))}
              items={[{ id: 'st1', type: 'image', render: () => <EditorialArtwork variant="studio-1" /> }]}
            />
            <div className={s['actionsRow']}>
              <div className={s['actionsLeft']}>
                <IconButton label="Like post" active={Boolean(likedIds.p2)} onClick={() => toggleLike('p2')}>
                  <Heart size={22} fill={likedIds.p2 ? 'currentColor' : 'none'} />
                </IconButton>
                <IconButton label="Comment"><MessageCircle size={22} /></IconButton>
                <IconButton label="Share"><Send size={22} /></IconButton>
              </div>
              <IconButton label="Save post" active={Boolean(savedIds.p2)} onClick={() => toggleSave('p2')}>
                <Bookmark size={22} fill={savedIds.p2 ? 'currentColor' : 'none'} />
              </IconButton>
            </div>
            <p className={s['likesText']}>{(641 + (likedIds.p2 ? 1 : 0)).toLocaleString()} likes</p>
            <p className={s['caption']}>
              <strong>zaramalik</strong>
              Monolith exhibition lighting test. Clean concrete and warm vermilion.
            </p>
          </article>

          <div className={s['caughtUp']}>
            <CheckCircle2 size={28} color="var(--accent)" strokeWidth={1.75} />
            <strong>You&apos;re all caught up</strong>
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
              You&apos;ve seen all new posts from the past 3 days.
            </span>
          </div>
        </div>

        <aside className={s['rightRail']} aria-label="Account and suggestions">
          <div className={s['railRow']}>
            <div className={s['railUser']}>
              <Avatar name="Abhijeet" size="md" />
              <div className={s['railUserText']}>
                <span className={s['railHandle']}>abhijeet.studio</span>
                <span className={s['railSub']}>Abhijeet · Atelier</span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => addToast('info', 'Profile switcher')}>Switch</Button>
          </div>

          <div className={s['railHead']}>
            <span>Suggested for you</span>
            <Button variant="ghost" size="sm" onClick={() => addToast('info', 'Open /explore/people')}>See all</Button>
          </div>

          {SUGGESTED.map((person) => {
            const isFollowing = Boolean(followed[person.id]);
            return (
              <div key={person.id} className={s['railRow']}>
                <div className={s['railUser']}>
                  <Avatar name={person.handle} size="sm" />
                  <div className={s['railUserText']}>
                    <span className={s['railHandle']}>{person.handle}</span>
                    <span className={s['railSub']}>{person.note}</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={isFollowing ? 'secondary' : 'primary'}
                  onClick={() => setFollowed((prev) => ({ ...prev, [person.id]: !isFollowing }))}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Button>
              </div>
            );
          })}

          <p className={s['railFooter']}>
            About · Privacy · Terms · Language (EN / हि) · © 2026 GenX
          </p>
        </aside>
      </main>

      <nav className={s['bottomBar']} aria-label="Mobile navigation">
        <IconButton label="Home" active><Home size={22} /></IconButton>
        <IconButton label="Explore"><Compass size={22} /></IconButton>
        <IconButton label="Reels"><Clapperboard size={22} /></IconButton>
        <IconButton label="Create"><PlusSquare size={22} /></IconButton>
        <IconButton label="Messages" badgeCount={3}><Send size={22} /></IconButton>
        <IconButton label="Profile"><User size={22} /></IconButton>
      </nav>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Post Options">
        <ActionMenu
          items={[
            { id: 'copy', label: 'Copy link', icon: <Copy size={16} />, onSelect: () => { setMenuOpen(false); addToast('success', 'Link copied'); } },
            { id: 'unfollow', label: 'Unfollow', icon: <UserX size={16} />, onSelect: () => { setMenuOpen(false); addToast('info', 'Unfollowed'); } },
            { id: 'report', label: 'Report post', icon: <Flag size={16} />, tone: 'danger', dividerBefore: true, onSelect: () => { setMenuOpen(false); addToast('warning', 'Reported'); } },
          ]}
        />
      </Sheet>
    </div>
  );
}
