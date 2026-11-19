import { describe, expect, it } from 'vitest';
import { notificationDeliveryAdapters } from './notification-delivery.js';

describe('notification delivery configuration', () => {
  it('keeps delivery disabled until each adapter is explicitly enabled', () => {
    expect(notificationDeliveryAdapters({})).toEqual([]);
  });
  it('requires valid endpoint URLs for enabled adapters', () => {
    expect(() => notificationDeliveryAdapters({ ENABLE_NOTIFICATION_EMAIL: 'true' })).toThrow('NOTIFICATION_EMAIL_URL is required');
    expect(() => notificationDeliveryAdapters({ ENABLE_NOTIFICATION_PUSH: 'true', NOTIFICATION_PUSH_URL: 'ftp://example.test' })).toThrow('NOTIFICATION_PUSH_URL must use');
    expect(notificationDeliveryAdapters({ ENABLE_NOTIFICATION_IN_APP: 'true', NOTIFICATION_IN_APP_URL: 'https://notify.example.test' }).map((adapter) => adapter.channel)).toEqual(['IN_APP']);
  });
});
