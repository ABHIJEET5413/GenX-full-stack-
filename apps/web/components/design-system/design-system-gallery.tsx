'use client';

import { useState } from 'react';
import { Bell, Bookmark, Copy, Flag, Heart, MessageCircle, MoreHorizontal, Send, Share2, Sparkles, Trash2, UserX } from 'lucide-react';
import {
  ActionMenu,
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  Input,
  MediaViewer,
  Modal,
  PostCardSkeleton,
  Sheet,
  StoryTraySkeleton,
  Switch,
  Tabs,
  themeTokens,
  useTheme,
  useToast,
} from '@genx/ui-kit';
import { EditorialArtwork } from './editorial-art';
import s from './design-system.module.css';

export function DesignSystemGallery() {
  const { resolvedTheme } = useTheme();
  const { addToast } = useToast();
  const tokens = themeTokens[resolvedTheme];

  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [privateSwitch, setPrivateSwitch] = useState(true);
  const [muteSwitch, setMuteSwitch] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(1420);

  const swatches: ReadonlyArray<{ name: string; value: string }> = [
    { name: 'bg (Canvas)', value: tokens.bg },
    { name: 'surface (Card)', value: tokens.surface },
    { name: 'surfaceElevated', value: tokens.surfaceElevated },
    { name: 'line (Hairline)', value: tokens.line },
    { name: 'ink (Primary)', value: tokens.ink },
    { name: 'muted', value: tokens.muted },
    { name: 'accent (Vermilion)', value: tokens.accent },
    { name: 'ringUnseen', value: tokens.ringUnseen },
    { name: 'ringCloseFriends', value: tokens.ringCloseFriends },
    { name: 'error', value: tokens.error },
  ];

  const menuItems = [
    { id: 'share', label: 'Share to chat', icon: <Send size={16} />, onSelect: () => addToast('info', 'Opened Share sheet') },
    { id: 'copy', label: 'Copy link', icon: <Copy size={16} />, onSelect: () => addToast('success', 'Link copied') },
    { id: 'unfollow', label: 'Unfollow @studio.mira', icon: <UserX size={16} />, onSelect: () => addToast('info', 'Unfollowed') },
    { id: 'report', label: 'Report post', icon: <Flag size={16} />, tone: 'danger' as const, dividerBefore: true, onSelect: () => addToast('warning', 'Report dialog') },
    { id: 'delete', label: 'Delete post', icon: <Trash2 size={16} />, tone: 'danger' as const, onSelect: () => addToast('error', 'Delete confirmation') },
  ];

  return (
    <div className={s['galleryWrap']}>
      <header className={s['hero']}>
        <p className={s['eyebrow']}>GENX DESIGN SYSTEM · PHASE 2 REVIEW</p>
        <h1 className={s['heroTitle']}>Atelier Obsidian &amp; Alabaster</h1>
        <p className={s['heroSub']}>
          A calm, high-craft visual foundation built for photography and motion: deep neutral obsidian and warm gallery paper, crisp hairline borders, restrained vermilion accents, and unified primitives across all seven sections.
        </p>
      </header>

      <section className={s['section']}>
        <div className={s['sectionHead']}>
          <h2 className={s['sectionTitle']}>1. Color &amp; Story Ring Tokens</h2>
          <span className={s['sectionMeta']}>Active resolved theme: {resolvedTheme}</span>
        </div>
        <div className={s['swatchGrid']}>
          {swatches.map((sw) => (
            <div key={sw.name} className={s['swatchCard']}>
              <div className={s['swatchChip']} style={{ background: sw.value }} />
              <div className={s['swatchMeta']}>
                <span className={s['swatchName']}>{sw.name}</span>
                <span className={s['swatchHex']}>{sw.value}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={s['section']}>
        <div className={s['sectionHead']}>
          <h2 className={s['sectionTitle']}>2. Typography &amp; Tabular Numerals</h2>
          <span className={s['sectionMeta']}>Instrument Serif · Plus Jakarta Sans · JetBrains Mono</span>
        </div>
        <div className={s['typeStack']}>
          <Card variant="flat" padding={20}>
            <p className={s['eyebrow']}>Display / Wordmark</p>
            <p style={{ fontFamily: 'var(--font-display, Georgia, serif)', fontSize: '2.4rem', margin: '8px 0 4px', lineHeight: 1.08 }}>
              GenX<span style={{ color: 'var(--accent)' }}>.</span> Visual Stories
            </p>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: 0 }}>
              Editorial serif for brand presence and feature headlines.
            </p>
          </Card>
          <Card variant="flat" padding={20}>
            <p className={s['eyebrow']}>UI Scale &amp; Counters</p>
            <p style={{ fontSize: '1.1rem', fontWeight: 700, margin: '8px 0 6px' }}>
              Geometric Sans for clarity at 90%–125% zoom
            </p>
            <p className={s['monoStat']} style={{ color: 'var(--inkSecondary)', fontSize: '0.9rem', margin: 0 }}>
              12,848 likes · 184 comments · 00:42 / 01:15
            </p>
          </Card>
        </div>
      </section>

      <section className={s['section']}>
        <div className={s['sectionHead']}>
          <h2 className={s['sectionTitle']}>3. Core Interactive Primitives</h2>
          <span className={s['sectionMeta']}>Buttons, IconButtons, Inputs, Switches, Badges, Tabs</span>
        </div>
        <div className={s['componentGrid']}>
          <Card variant="flat" padding={20} className={s['stack']}>
            <strong>Buttons &amp; Icon Buttons</strong>
            <div className={s['row']}>
              <Button variant="primary" size="sm">Follow</Button>
              <Button variant="secondary" size="sm">Following</Button>
              <Button variant="ghost" size="sm">Message</Button>
              <Button variant="danger" size="sm">Remove</Button>
              <Button variant="primary" size="sm" loading>Saving</Button>
            </div>
            <div className={s['row']}>
              <IconButton
                label="Like"
                active={liked}
                onClick={() => {
                  setLiked((v) => !v);
                  setLikeCount((c) => (liked ? c - 1 : c + 1));
                }}
              >
                <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
              </IconButton>
              <IconButton label="Comments"><MessageCircle size={20} /></IconButton>
              <IconButton label="Share"><Send size={20} /></IconButton>
              <IconButton label="Save"><Bookmark size={20} /></IconButton>
              <IconButton label="Notifications" badgeCount={7}><Bell size={20} /></IconButton>
              <IconButton label="More"><MoreHorizontal size={20} /></IconButton>
              <span className={s['monoStat']} style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                {likeCount.toLocaleString()} likes
              </span>
            </div>
          </Card>

          <Card variant="flat" padding={20} className={s['stack']}>
            <strong>Inputs, Switches &amp; Badges</strong>
            <Input label="Username" placeholder="abhijeet.studio" helperText="Checked live against availability" />
            <Input label="Password" inputType="password" defaultValue="supersecret" />
            <Switch
              checked={privateSwitch}
              onChange={setPrivateSwitch}
              label="Private account"
              description="Only approved followers can see your posts and stories."
            />
            <Switch checked={muteSwitch} onChange={setMuteSwitch} label="Mute all notifications" />
            <div className={s['row']}>
              <Badge variant="default">Following</Badge>
              <Badge variant="accent">Close Friends</Badge>
              <Badge variant="success">Verified</Badge>
              <Badge variant="warning">Pending</Badge>
              <Badge variant="error">Blocked</Badge>
            </div>
          </Card>

          <Card variant="flat" padding={20} className={s['stack']}>
            <strong>Avatar Story Rings &amp; Presence</strong>
            <div className={s['row']} style={{ gap: 18 }}>
              <div className={s['ringDemo']}>
                <Avatar name="Abhijeet" size="lg" showAddBadge />
                <span>Your story</span>
              </div>
              <div className={s['ringDemo']}>
                <Avatar name="Mira Chen" size="lg" ring="unseen" />
                <span>Unseen</span>
              </div>
              <div className={s['ringDemo']}>
                <Avatar name="Zara Malik" size="lg" ring="close-friends" />
                <span>Close Friends</span>
              </div>
              <div className={s['ringDemo']}>
                <Avatar name="Noah Vance" size="lg" ring="seen" online />
                <span>Seen + Online</span>
              </div>
            </div>
            <Tabs
              items={[
                { key: 'posts', label: 'Posts', content: <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>3-column 4:5 grid with pinned &amp; carousel badges.</span> },
                { key: 'reels', label: 'Reels', content: <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>9:16 vertical reel grid with play count overlay.</span> },
                { key: 'saved', label: 'Saved', content: <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>Private collections &amp; all saved posts.</span> },
              ]}
            />
          </Card>
        </div>
      </section>

      <section className={s['section']}>
        <div className={s['sectionHead']}>
          <h2 className={s['sectionTitle']}>4. Overlays, Action Menu &amp; MediaViewer</h2>
          <span className={s['sectionMeta']}>Modal · Responsive Bottom Sheet · Double-Tap Carousel</span>
        </div>
        <div className={s['componentGrid']}>
          <Card variant="flat" padding={20} className={s['stack']}>
            <strong>Dialogs, Bottom Sheets &amp; Toasts</strong>
            <div className={s['row']}>
              <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>Open Modal</Button>
              <Button variant="secondary" size="sm" onClick={() => setSheetOpen(true)}>Open Sheet</Button>
              <Button variant="ghost" size="sm" onClick={() => addToast('success', 'Saved to collection')}>Toast</Button>
            </div>
            <ActionMenu items={menuItems} ariaLabel="Sample post menu" />
          </Card>

          <Card variant="flat" padding={20} className={s['stack']}>
            <strong>MediaViewer (Carousel + Double-Tap Heart Burst)</strong>
            <MediaViewer
              aspectRatio="4 / 5"
              onDoubleTapLike={() => addToast('info', 'Liked via double-tap')}
              items={[
                { id: 's1', type: 'image', render: () => <EditorialArtwork variant="kyoto-1" /> },
                { id: 's2', type: 'image', render: () => <EditorialArtwork variant="kyoto-2" /> },
                { id: 's3', type: 'image', render: () => <EditorialArtwork variant="kyoto-3" /> },
              ]}
            />
          </Card>
        </div>
      </section>

      <section className={s['section']}>
        <div className={s['sectionHead']}>
          <h2 className={s['sectionTitle']}>5. Loading Skeletons &amp; Designed States</h2>
          <span className={s['sectionMeta']}>Zero-CLS Shimmer · Empty · Error · Offline · Private</span>
        </div>
        <div className={s['componentGrid']}>
          <Card variant="flat" padding={20}>
            <StoryTraySkeleton count={5} />
            <PostCardSkeleton />
          </Card>
          <div className={s['emptyGrid']}>
            <EmptyState
              variant="empty"
              icon={<Sparkles size={24} />}
              title="No posts yet"
              description="Follow creators or share your first frame to start your timeline."
              actionLabel="Explore creators"
              onAction={() => addToast('info', 'Navigate to /explore')}
            />
            <EmptyState
              variant="error"
              title="Couldn't load feed"
              description="Something interrupted the request. Your drafts are safe."
              actionLabel="Retry"
              onAction={() => addToast('info', 'Retrying...')}
            />
            <EmptyState
              variant="offline"
              title="You're offline"
              description="Queued likes and messages will sync automatically once connected."
            />
            <EmptyState
              variant="denied"
              title="This account is private"
              description="Follow @atelier.mira to view their posts, reels, and highlights."
              actionLabel="Follow"
              onAction={() => addToast('success', 'Follow request sent')}
            />
          </div>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Editorial Post Details" size="sm">
        <p style={{ margin: 0, color: 'var(--inkSecondary)', lineHeight: 1.55 }}>
          Keyboard focus is trapped inside dialogs, Escape closes cleanly, and focus returns to the trigger element.
        </p>
      </Modal>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Post Options">
        <ActionMenu items={menuItems} ariaLabel="Sheet actions" />
      </Sheet>
    </div>
  );
}
