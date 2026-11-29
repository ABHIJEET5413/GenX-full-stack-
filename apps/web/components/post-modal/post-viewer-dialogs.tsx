'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Calendar, Lock, ShieldCheck } from 'lucide-react';
import { Avatar, Button, Modal, Switch } from '@genx/ui-kit';
import type { NormalizedFeedAuthor } from '../../lib/feed-format';
import type { SafetyReportCategory } from '../../lib/social-types';
import { useLocale } from '../app-providers';

interface EditPostModalProps {
  open: boolean;
  initialCaption: string;
  initialLocation: string;
  initialHideLikes: boolean;
  initialCommentsDisabled: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (values: {
    caption: string | null;
    location: string | null;
    hideLikeCount: boolean;
    commentsDisabled: boolean;
  }) => Promise<void>;
}

const inputStyle = {
  padding: '8px 10px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: 'var(--bg)',
  color: 'var(--ink)',
  font: 'inherit',
} as const;

const textareaStyle = {
  ...inputStyle,
  minHeight: 90,
  padding: 10,
  resize: 'vertical' as const,
};

export function EditPostModal({
  open,
  initialCaption,
  initialLocation,
  initialHideLikes,
  initialCommentsDisabled,
  busy,
  onClose,
  onSubmit,
}: EditPostModalProps) {
  const { tr } = useLocale();
  const [caption, setCaption] = useState(initialCaption);
  const [location, setLocation] = useState(initialLocation);
  const [hideLikes, setHideLikes] = useState(initialHideLikes);
  const [commentsDisabled, setCommentsDisabled] = useState(initialCommentsDisabled);

  useEffect(() => {
    if (!open) return;
    setCaption(initialCaption);
    setLocation(initialLocation);
    setHideLikes(initialHideLikes);
    setCommentsDisabled(initialCommentsDisabled);
  }, [open, initialCaption, initialLocation, initialHideLikes, initialCommentsDisabled]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tr('feed.editPostTitle')}
      size="sm"
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button type="button" variant="ghost" onClick={onClose}>
            {tr('feed.cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            loading={busy}
            disabled={busy}
            onClick={() =>
              void onSubmit({
                caption: caption.trim() ? caption.trim() : null,
                location: location.trim() ? location.trim() : null,
                hideLikeCount: hideLikes,
                commentsDisabled,
              })
            }
          >
            {tr('feed.saveChanges')}
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={2200}
          placeholder={tr('feed.captionPlaceholder')}
          aria-label={tr('upload.captionLabel')}
          style={textareaStyle}
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          maxLength={120}
          placeholder={tr('upload.locationPlaceholder')}
          aria-label={tr('upload.locationPlaceholder')}
          style={inputStyle}
        />
        <Switch checked={hideLikes} onChange={setHideLikes} label={tr('upload.hideLikeCount')} />
        <Switch checked={commentsDisabled} onChange={setCommentsDisabled} label={tr('upload.turnOffCommenting')} />
      </div>
    </Modal>
  );
}

interface ReportPostModalProps {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (category: SafetyReportCategory, details: string) => Promise<void>;
}

const REPORT_CATEGORIES: readonly { id: SafetyReportCategory; label: string }[] = [
  { id: 'SPAM', label: 'Spam or misleading' },
  { id: 'HARASSMENT', label: 'Harassment or bullying' },
  { id: 'IMPERSONATION', label: 'Impersonation' },
  { id: 'SELF_HARM', label: 'Self-harm or dangerous behavior' },
  { id: 'OTHER', label: 'Something else' },
];

export function ReportPostModal({ open, busy, onClose, onSubmit }: ReportPostModalProps) {
  const { tr } = useLocale();
  const [category, setCategory] = useState<SafetyReportCategory>('SPAM');
  const [details, setDetails] = useState('');

  useEffect(() => {
    if (!open) return;
    setCategory('SPAM');
    setDetails('');
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tr('feed.reportPost')}
      size="sm"
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button type="button" variant="ghost" onClick={onClose}>
            {tr('feed.cancel')}
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={busy}
            disabled={busy || details.trim().length < 5}
            onClick={() => void onSubmit(category, details.trim())}
          >
            {tr('feed.reportPost')}
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as SafetyReportCategory)}
          aria-label="Report reason"
          style={inputStyle}
        >
          {REPORT_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          maxLength={1000}
          placeholder="Tell us why you are reporting this post (at least 5 characters)..."
          aria-label="Report details"
          style={textareaStyle}
        />
      </div>
    </Modal>
  );
}

interface AboutAccountModalProps {
  open: boolean;
  author: NormalizedFeedAuthor;
  isPrivate: boolean;
  postCreatedAt: string;
  onClose: () => void;
}

export function AboutAccountModal({ open, author, isPrivate, postCreatedAt, onClose }: AboutAccountModalProps) {
  const { tr } = useLocale();
  const formattedDate = new Date(postCreatedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Modal open={open} onClose={onClose} title={tr('feed.aboutAccount')} size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
        <Avatar
          size="lg"
          name={author.displayName || author.username}
          {...(author.avatarUrl ? { src: author.avatarUrl } : {})}
        />
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '1.05rem' }}>
            <span>@{author.username}</span>
            {author.verifiedBadge && <BadgeCheck size={16} style={{ color: 'var(--accent)' }} />}
          </div>
          {author.displayName && <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>{author.displayName}</div>}
        </div>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)' }}>{tr('feed.aboutAccountDesc')}</p>
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: 12,
            borderRadius: 12,
            border: '1px solid var(--line)',
            textAlign: 'left',
            fontSize: '0.86rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={15} />
            <span>Post published: {formattedDate}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isPrivate ? <Lock size={15} /> : <ShieldCheck size={15} />}
            <span>Account visibility: {isPrivate ? 'Private' : 'Public'}</span>
          </div>
        </div>
        {author.handleHref && (
          <Link href={author.handleHref} onClick={onClose} style={{ width: '100%' }}>
            <Button type="button" variant="secondary" style={{ width: '100%' }}>
              {tr('feed.goToProfile')}
            </Button>
          </Link>
        )}
      </div>
    </Modal>
  );
}

interface PostViewerDialogsProps {
  author: NormalizedFeedAuthor;
  isPrivate: boolean;
  postCreatedAt: string;
  caption: string | null;
  location: string | null;
  hideLikeCount: boolean;
  commentsDisabled: boolean;
  editOpen: boolean;
  reportOpen: boolean;
  aboutOpen: boolean;
  busy: boolean;
  onCloseEdit: () => void;
  onCloseReport: () => void;
  onCloseAbout: () => void;
  onSubmitEdit: (values: {
    caption: string | null;
    location: string | null;
    hideLikeCount: boolean;
    commentsDisabled: boolean;
  }) => Promise<void>;
  onSubmitReport: (category: SafetyReportCategory, details: string) => Promise<void>;
}

export function PostViewerDialogs({
  author,
  isPrivate,
  postCreatedAt,
  caption,
  location,
  hideLikeCount,
  commentsDisabled,
  editOpen,
  reportOpen,
  aboutOpen,
  busy,
  onCloseEdit,
  onCloseReport,
  onCloseAbout,
  onSubmitEdit,
  onSubmitReport,
}: PostViewerDialogsProps) {
  return (
    <>
      <EditPostModal
        open={editOpen}
        initialCaption={caption ?? ''}
        initialLocation={location ?? ''}
        initialHideLikes={hideLikeCount}
        initialCommentsDisabled={commentsDisabled}
        busy={busy}
        onClose={onCloseEdit}
        onSubmit={onSubmitEdit}
      />
      <ReportPostModal open={reportOpen} busy={busy} onClose={onCloseReport} onSubmit={onSubmitReport} />
      <AboutAccountModal
        open={aboutOpen}
        author={author}
        isPrivate={isPrivate}
        postCreatedAt={postCreatedAt}
        onClose={onCloseAbout}
      />
    </>
  );
}
