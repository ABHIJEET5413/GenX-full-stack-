import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
if (executablePath) {
  test.use({ launchOptions: { executablePath } });
}

const screenshotDir = process.env.SCREENSHOT_DIR;

async function shot(page: Page, filename: string): Promise<void> {
  if (!screenshotDir) return;
  await page.screenshot({ path: path.join(screenshotDir, filename), fullPage: false });
}

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
}

const ME_USER = {
  id: 'u-me',
  username: 'atelier_lead',
  name: 'Atelier Lead',
  avatarUrl: null,
  avatarSmallUrl: null,
  verifiedBadge: true,
  isPrivate: false,
  accountType: 'NORMAL',
  isTeen: false,
};

const NOW_ISO = new Date().toISOString();
const OLDER_ISO = new Date(Date.now() - 3 * 3600_000).toISOString();

const CONVERSATIONS = [
  {
    id: 'conv-1',
    status: 'ACTIVE',
    myRole: 'MEMBER',
    createdAt: OLDER_ISO,
    lastMessageAt: NOW_ISO,
    lastReadAt: OLDER_ISO,
    peerLastReadAt: NOW_ISO,
    mutedAt: null,
    archivedAt: null,
    unreadCount: 0,
    previewText: 'Lookbook selects are ready for review.',
    peer: {
      id: 'u-maya',
      username: 'maya.studio',
      name: 'Maya Studio',
      avatarUrl: null,
      verifiedBadge: true,
      showActivityStatus: true,
      online: true,
      lastActiveAt: NOW_ISO,
    },
    lastMessage: {
      id: 'msg-2',
      senderId: 'u-me',
      type: 'TEXT',
      text: 'Lookbook selects are ready for review.',
      createdAt: NOW_ISO,
      unsentAt: null,
    },
  },
  {
    id: 'conv-2',
    status: 'ACTIVE',
    myRole: 'MEMBER',
    createdAt: OLDER_ISO,
    lastMessageAt: OLDER_ISO,
    lastReadAt: OLDER_ISO,
    peerLastReadAt: null,
    mutedAt: null,
    archivedAt: null,
    unreadCount: 2,
    previewText: 'Sent soundcheck notes.',
    peer: {
      id: 'u-rohan',
      username: 'rohan.lens',
      name: 'Rohan Verma',
      avatarUrl: null,
      verifiedBadge: false,
      showActivityStatus: true,
      online: false,
      lastActiveAt: OLDER_ISO,
    },
    lastMessage: {
      id: 'msg-r1',
      senderId: 'u-rohan',
      type: 'TEXT',
      text: 'Sent soundcheck notes.',
      createdAt: OLDER_ISO,
      unsentAt: null,
    },
  },
];

const MESSAGES_C1 = [
  {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'u-maya',
    type: 'TEXT',
    body: 'Replied to story: Golden hour roof shoot looks surreal.',
    text: 'Replied to story: Golden hour roof shoot looks surreal.',
    mediaUrls: [],
    mediaMeta: { storyId: 'story-9' },
    sharedPostId: null,
    sharedPost: null,
    replyToMessageId: null,
    attachmentMediaId: null,
    attachmentType: null,
    linkPreviewUrl: null,
    linkPreviewTitle: null,
    linkPreviewDescription: null,
    createdAt: OLDER_ISO,
    editedAt: null,
    unsentAt: null,
    reactions: [{ userId: 'u-me', emoji: '❤️', createdAt: OLDER_ISO }],
  },
  {
    id: 'msg-2',
    conversationId: 'conv-1',
    senderId: 'u-me',
    type: 'TEXT',
    body: 'Lookbook selects are ready for review.',
    text: 'Lookbook selects are ready for review.',
    mediaUrls: [],
    mediaMeta: null,
    sharedPostId: null,
    sharedPost: null,
    replyToMessageId: 'msg-1',
    attachmentMediaId: null,
    attachmentType: null,
    linkPreviewUrl: null,
    linkPreviewTitle: null,
    linkPreviewDescription: null,
    createdAt: NOW_ISO,
    editedAt: null,
    unsentAt: null,
    reactions: [],
  },
];

async function setupDmStubs(page: Page) {
  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage(() => undefined);
  });

  await page.route('**/*', async (route) => {
    const req = route.request();
    const type = req.resourceType();
    if (type !== 'fetch' && type !== 'xhr') {
      await route.continue();
      return;
    }

    const url = new URL(req.url());
    const pathName = url.pathname;
    const method = req.method().toUpperCase();
    const json = (data: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) });

    if (pathName.endsWith('/auth/me') || pathName === '/me') return json({ user: ME_USER });
    if (pathName === '/v1/notifications/unread-count') return json({ total: 0, followRequests: 0 });
    if (pathName === '/v1/conversations' && method === 'POST') return json({ id: 'conv-group-1' }, 201);
    if (pathName === '/v1/conversations') return json({ items: CONVERSATIONS, unreadRequestsCount: 1 });
    if (pathName === '/v1/conversations/conv-1') return json({ ...CONVERSATIONS[0], sentByMeCount: 1, isBlocked: false });
    if (pathName === '/v1/conversations/conv-2') return json({ ...CONVERSATIONS[1], sentByMeCount: 0, isBlocked: false });
    if (pathName === '/v1/conversations/conv-1/messages' && method === 'POST') {
      const body = JSON.parse(req.postData() || '{}') as { text?: string; replyToMessageId?: string };
      return json({
        ...MESSAGES_C1[1],
        id: `msg-sent-${Date.now()}`,
        text: body.text ?? '',
        body: body.text ?? '',
        replyToMessageId: body.replyToMessageId ?? null,
        createdAt: new Date().toISOString(),
      }, 201);
    }
    if (pathName.endsWith('/messages')) return json({ items: [...MESSAGES_C1].reverse() });
    if (pathName.endsWith('/read')) return json({ readAt: NOW_ISO, seenEmitted: true });
    if (pathName.endsWith('/media')) return json({ items: [] });
    if (pathName === '/v1/messages/edit') {
      const body = JSON.parse(req.postData() || '{}') as { messageId: string; body: string };
      return json({ ...MESSAGES_C1[1], id: body.messageId, text: body.body, body: body.body, editedAt: new Date().toISOString() });
    }
    if (pathName === '/v1/messages/search') {
      return json({ items: [{ id: 'msg-2', conversationId: 'conv-1', senderId: 'u-me', body: 'Lookbook selects are ready for review.', createdAt: NOW_ISO }] });
    }
    if (pathName === '/v1/messages/forward') return json(MESSAGES_C1[1]);
    if (pathName === '/v1/me/activity-status') return json({ showActivityStatus: true, lastActiveAt: NOW_ISO });
    if (pathName === '/v1/relationships/following') return json({ items: [] });
    if (pathName === '/v1/search') {
      return json({
        users: [
          { id: 'u-maya', username: 'maya.studio', name: 'Maya Studio', avatarUrl: null, isFollowing: true, isPrivate: false, verifiedBadge: true },
          { id: 'u-rohan', username: 'rohan.lens', name: 'Rohan Verma', avatarUrl: null, isFollowing: false, isPrivate: false, verifiedBadge: false },
        ],
        hashtags: [],
        posts: [],
      });
    }
    return json({ ok: true, items: [] });
  });
}

test.describe('Phase 3.6 Messages (Direct) parity', () => {
  test('supports story replies, quoted reply, 15m edit, vanish mode, in-chat search, info drawer, and pin', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await setupDmStubs(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/messages/conv-1', { waitUntil: 'networkidle' });

    await expect(page.getByRole('link', { name: /Maya Studio/i }).first()).toBeVisible();
    await expect(page.getByText('Replied to story', { exact: true })).toBeVisible();
    await expect(page.getByText('Seen', { exact: true })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p36-messages-desktop.png');

    // In-chat Search
    await page.getByRole('button', { name: 'Search in conversation' }).click();
    await page.getByPlaceholder('Search messages…').fill('Lookbook');
    await expect(page.getByRole('button', { name: /^Lookbook selects are ready/i })).toBeVisible();
    await page.getByRole('button', { name: 'Search in conversation' }).click();

    // Edit own recent message
    await page.getByRole('button', { name: 'Edit' }).first().click({ force: true });
    await page.getByRole('textbox', { name: 'Edit message' }).fill('Lookbook selects updated.');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Lookbook selects updated.')).toBeVisible();
    await expect(page.getByText('Edited')).toBeVisible();

    // Reply-to message & send
    await page.getByRole('button', { name: 'Reply' }).first().click({ force: true });
    await expect(page.getByText(/Replying to/i)).toBeVisible();
    await page.getByPlaceholder('Message...').fill('Confirmed for print.');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText('Confirmed for print.')).toBeVisible();

    // Vanish mode + Info drawer (Pin, Activity status, Restrict)
    await page.getByRole('button', { name: 'Vanish mode' }).click();
    await expect(page.getByText(/Vanish mode is on/i).first()).toBeVisible();
    await page.getByRole('button', { name: 'Chat details' }).click();
    await expect(page.getByRole('button', { name: 'Pin chat' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Restrict' })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p36-messages-vanish-desktop.png');

    // Toggle Pin
    await page.getByRole('button', { name: 'Pin chat' }).click();
    await expect(page.getByRole('button', { name: 'Unpin chat' })).toBeVisible();

    // Group creation modal multi-select check
    await page.getByRole('button', { name: 'New message', exact: true }).click();
    await page.getByRole('option', { name: /maya.studio/i }).click();
    await page.getByRole('option', { name: /rohan.lens/i }).click();
    await expect(page.getByPlaceholder('Group name (optional)')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create group (2)' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('renders Messages cleanly at tablet and mobile viewports', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await setupDmStubs(page);

    await page.setViewportSize({ width: 900, height: 1024 });
    await page.goto('/messages/conv-1', { waitUntil: 'networkidle' });
    await expect(page.getByRole('link', { name: /Maya Studio/i }).first()).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p36-messages-tablet.png');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/messages/conv-1', { waitUntil: 'networkidle' });
    await expect(page.getByRole('link', { name: /Maya Studio/i }).first()).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p36-messages-mobile.png');

    expect(consoleErrors).toEqual([]);
  });
});
