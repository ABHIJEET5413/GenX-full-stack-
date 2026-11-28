import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import type { Server } from 'socket.io';

export const redisUrlFor = (enabled: boolean, value: string | undefined): string | undefined => {
  if (!enabled) return undefined;
  if (!value) throw new Error('REDIS_URL is required when ENABLE_REALTIME_REDIS=true');
  const url = new URL(value);
  if (url.protocol !== 'redis:' && url.protocol !== 'rediss:') throw new Error('REDIS_URL must use redis:// or rediss://');
  return url.toString();
};

export const attachRedisAdapter = async (io: Server, url: string): Promise<void> => {
  const publisher = new Redis(url, { lazyConnect: true, maxRetriesPerRequest: null });
  const subscriber = publisher.duplicate({ lazyConnect: true, maxRetriesPerRequest: null });
  publisher.on('error', () => undefined);
  subscriber.on('error', () => undefined);
  try {
    await Promise.all([publisher.connect(), subscriber.connect()]);
    io.adapter(createAdapter(publisher, subscriber));
  } catch (error: unknown) {
    publisher.disconnect();
    subscriber.disconnect();
    throw error;
  }
};
