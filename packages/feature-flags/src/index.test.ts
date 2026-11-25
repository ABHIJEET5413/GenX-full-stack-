import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EnvFeatureFlagProvider,
  FeatureFlags,
  createFeatureFlags,
  type FeatureFlagProvider,
} from './index.js';

describe('EnvFeatureFlagProvider', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('reads ENABLE_<FLAG> from process.env with uppercasing and dot replacement', () => {
    process.env['ENABLE_FEED_RANKING'] = 'true';
    process.env['ENABLE_REALTIME_REDIS'] = 'false';

    const provider = new EnvFeatureFlagProvider();

    expect(provider.isEnabled('feed.ranking')).toBe(true);
    expect(provider.isEnabled('FEED_RANKING')).toBe(true);
    expect(provider.isEnabled('realtime.redis')).toBe(false);
    expect(provider.isEnabled('missing.flag')).toBe(false);
  });
});

describe('FeatureFlags', () => {
  it('runs fn when enabled and returns fallback without calling fn when disabled', async () => {
    const provider: FeatureFlagProvider = {
      isEnabled: (flag) => flag === 'beta.feature',
    };
    const flags = createFeatureFlags(provider);
    expect(flags).toBeInstanceOf(FeatureFlags);

    const enabledFn = vi.fn(() => 'active');
    const disabledFn = vi.fn(() => 'should-not-run');

    await expect(flags.gate('beta.feature', enabledFn, 'fallback')).resolves.toBe('active');
    expect(enabledFn).toHaveBeenCalledTimes(1);

    await expect(flags.gate('off.feature', disabledFn, 'fallback')).resolves.toBe('fallback');
    expect(disabledFn).not.toHaveBeenCalled();

    await expect(flags.gate('off.feature', disabledFn)).resolves.toBeUndefined();
  });

  it('requireEnabled resolves when enabled and throws when disabled', async () => {
    const flags = createFeatureFlags(
      new EnvFeatureFlagProvider({ ENABLE_MESSAGING_OUTBOX: 'true' }),
    );

    await expect(flags.requireEnabled('messaging.outbox')).resolves.toBeUndefined();
    await expect(flags.requireEnabled('notification.push')).rejects.toThrow(
      'Feature flag "notification.push" is disabled',
    );
  });
});
