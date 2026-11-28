import { randomUUID } from 'node:crypto';
import type {
  InternalNotificationEvent,
  NotificationPreferences,
} from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import { processNotificationEvent, truncateNotifPreview } from './notification-v2-events.js';
import {
  fetchNotificationsPage,
  fetchUnreadSummary,
  resolveNotifTables,
  type NotifTables,
  type RawNotificationItem,
} from './notification-v2-queries.js';

export type NotificationRealtimeHooks = {
  onNew?: (recipientId: string, payload: { notification: RawNotificationItem; unreadCount: number; pendingFollowRequestsCount?: number }) => void;
  onUpdated?: (
    recipientId: string,
    payload: {
      notification?: RawNotificationItem;
      deletedId?: string;
      readIds?: string[];
      readAll?: boolean;
      unreadCount: number;
      pendingFollowRequestsCount?: number;
    },
  ) => void;
  onFollowAccepted?: (requesterId: string, payload: { targetUserId: string; targetUsername?: string }) => void;
};

const RETENTION_DAYS = 90;

export class NotificationService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly hooks?: NotificationRealtimeHooks,
  ) {}

  async getPreferences(userId: string): Promise<NotificationPreferences> {
    const row = await this.prisma.notificationPreference.findUnique({ where: { userId } });
    return {
      likes: row?.likes ?? true,
      comments: row?.comments ?? true,
      follows: row?.follows ?? true,
      messages: row?.messages ?? true,
    };
  }

  async updatePreferences(userId: string, prefs: NotificationPreferences): Promise<NotificationPreferences> {
    const saved = await this.prisma.notificationPreference.upsert({
      where: { userId },
      create: { userId, ...prefs },
      update: prefs,
    });
    return { likes: saved.likes, comments: saved.comments, follows: saved.follows, messages: saved.messages };
  }

  private async isCategoryEnabled(userId: string, kind: string): Promise<boolean> {
    if (kind === 'MISSED_CALL' || kind === 'SYSTEM') return true;
    const prefs = await this.getPreferences(userId);
    if (kind === 'LIKE_POST' || kind === 'LIKE_REEL' || kind === 'LIKE_COMMENT') return prefs.likes;
    if (kind === 'COMMENT' || kind === 'REPLY' || kind === 'MENTION') return prefs.comments;
    if (kind === 'FOLLOW' || kind === 'FOLLOW_REQUEST' || kind === 'FOLLOW_REQUEST_ACCEPTED') return prefs.follows;
    if (kind === 'MESSAGE') return prefs.messages;
    return true;
  }

  private async canNotifyActor(t: NotifTables, recipientId: string, actorId: string | undefined): Promise<boolean> {
    if (!actorId || actorId === recipientId) return false;
    if (t.blockTbl) {
      const blocked = await this.prisma.$queryRawUnsafe<Array<{ hit: number }>>(
        `SELECT 1 AS hit FROM ${t.blockTbl}
         WHERE ("sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid)
            OR ("sourceUserId" = $2::uuid AND "targetUserId" = $1::uuid)
         LIMIT 1`,
        recipientId,
        actorId,
      );
      if (blocked.length > 0) return false;
    }
    if (t.prefRelTbl) {
      const muted = await this.prisma.$queryRawUnsafe<Array<{ hit: number }>>(
        `SELECT 1 AS hit FROM ${t.prefRelTbl}
         WHERE "sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid AND preference = 'MUTE'
         LIMIT 1`,
        recipientId,
        actorId,
      );
      if (muted.length > 0) return false;
    }
    return true;
  }

  private async emitById(t: NotifTables, recipientId: string, notifId: string, isNew: boolean): Promise<void> {
    if (!this.hooks?.onNew && !this.hooks?.onUpdated) return;
    const [page, summary] = await Promise.all([
      fetchNotificationsPage(this.prisma, t, recipientId, undefined, 1, notifId),
      fetchUnreadSummary(this.prisma, t, recipientId),
    ]);
    const item = page.items[0];
    if (!item) return;
    if (isNew) {
      this.hooks.onNew?.(recipientId, {
        notification: item,
        unreadCount: summary.unreadCount,
        pendingFollowRequestsCount: summary.pendingFollowRequestsCount,
      });
    } else {
      this.hooks.onUpdated?.(recipientId, {
        notification: item,
        unreadCount: summary.unreadCount,
        pendingFollowRequestsCount: summary.pendingFollowRequestsCount,
      });
    }
  }

  private async emitUpdatedSummary(t: NotifTables, recipientId: string, extra: { deletedId?: string; readIds?: string[]; readAll?: boolean }): Promise<void> {
    if (!this.hooks?.onUpdated) return;
    const summary = await fetchUnreadSummary(this.prisma, t, recipientId);
    this.hooks.onUpdated(recipientId, {
      ...extra,
      unreadCount: summary.unreadCount,
      pendingFollowRequestsCount: summary.pendingFollowRequestsCount,
    });
  }

  async notifyCreatedId(recipientId: string, notificationId: string): Promise<void> {
    const t = await resolveNotifTables(this.prisma);
    if (t) await this.emitById(t, recipientId, notificationId, true);
  }

  async processEvent(event: InternalNotificationEvent): Promise<void> {
    const t = await resolveNotifTables(this.prisma);
    if (!t) return;
    await processNotificationEvent(
      {
        prisma: this.prisma,
        canNotifyActor: this.canNotifyActor.bind(this),
        isCategoryEnabled: this.isCategoryEnabled.bind(this),
        emitById: this.emitById.bind(this),
        emitUpdatedSummary: this.emitUpdatedSummary.bind(this),
        emitFollowAccepted: (requesterId, payload) => {
          this.hooks?.onFollowAccepted?.(requesterId, payload);
        },
      },
      t,
      event,
    );
  }

  async recordMessageNotification(input: {
    recipientId: string;
    senderId: string;
    conversationId: string;
    previewText: string;
    isActiveConv: boolean;
  }): Promise<void> {
    if (input.isActiveConv) return;
    const t = await resolveNotifTables(this.prisma);
    if (!t) return;
    if (!(await this.canNotifyActor(t, input.recipientId, input.senderId))) return;
    if (!(await this.isCategoryEnabled(input.recipientId, 'MESSAGE'))) return;
    const now = new Date();
    const groupKey = `message:${input.senderId}:${input.conversationId}`;
    const existing = await this.prisma.notification.findUnique({ where: { recipientId_groupKey: { recipientId: input.recipientId, groupKey } } });
    const id = existing?.id ?? randomUUID();
    const nextCount = existing && !existing.readAt ? existing.count + 1 : 1;
    await this.prisma.notification.upsert({
      where: { recipientId_groupKey: { recipientId: input.recipientId, groupKey } },
      create: {
        id,
        recipientId: input.recipientId,
        groupKey,
        type: 'MESSAGE',
        targetType: 'CONVERSATION',
        conversationId: input.conversationId,
        previewText: truncateNotifPreview(input.previewText, 80),
        actorId: input.senderId,
        count: 1,
        latestEventAt: now,
      },
      update: {
        type: 'MESSAGE',
        previewText: truncateNotifPreview(input.previewText, 80),
        actorId: input.senderId,
        count: nextCount,
        latestEventAt: now,
        readAt: null,
      },
    });
    await this.emitById(t, input.recipientId, id, !existing);
  }

  async markConversationMessagesRead(userId: string, conversationId: string): Promise<void> {
    const res = await this.prisma.notification.updateMany({
      where: { recipientId: userId, conversationId, type: { in: ['MESSAGE', 'MESSAGE_RECEIVED'] }, readAt: null },
      data: { readAt: new Date() },
    });
    if (res.count > 0) {
      const t = await resolveNotifTables(this.prisma);
      if (t) await this.emitUpdatedSummary(t, userId, {});
    }
  }

  async list(userId: string, query: { cursor?: string | undefined; limit: number }) {
    const t = await resolveNotifTables(this.prisma);
    if (!t) return { items: [], unreadCount: 0, pendingFollowRequestsCount: 0 };
    const [page, summary] = await Promise.all([
      fetchNotificationsPage(this.prisma, t, userId, query.cursor, query.limit),
      fetchUnreadSummary(this.prisma, t, userId),
    ]);
    return { ...page, ...summary };
  }

  async unreadSummary(userId: string) {
    const t = await resolveNotifTables(this.prisma);
    if (!t) return { unreadCount: 0, pendingFollowRequestsCount: 0 };
    return fetchUnreadSummary(this.prisma, t, userId);
  }

  async markReadOne(userId: string, notificationId: string): Promise<void> {
    const res = await this.prisma.notification.updateMany({
      where: { id: notificationId, recipientId: userId, readAt: null },
      data: { readAt: new Date() },
    });
    if (res.count > 0) {
      const t = await resolveNotifTables(this.prisma);
      if (t) await this.emitUpdatedSummary(t, userId, { readIds: [notificationId] });
    }
  }

  async markAllRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { recipientId: userId, readAt: null },
      data: { readAt: new Date() },
    });
    const t = await resolveNotifTables(this.prisma);
    if (t) await this.emitUpdatedSummary(t, userId, { readAll: true });
  }

  async deleteOne(userId: string, notificationId: string): Promise<void> {
    await this.prisma.notification.deleteMany({ where: { id: notificationId, recipientId: userId } });
    const t = await resolveNotifTables(this.prisma);
    if (t) await this.emitUpdatedSummary(t, userId, { deletedId: notificationId });
  }

  async runCleanup90Days(): Promise<number> {
    const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000);
    const res = await this.prisma.notification.deleteMany({ where: { latestEventAt: { lt: cutoff } } });
    return res.count;
  }
}
