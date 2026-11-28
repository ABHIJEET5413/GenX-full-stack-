import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import multipart from '@fastify/multipart';
import { AVATAR_MAX_BYTES, InvalidAvatarFileError, processAvatarImage } from '../avatar-processor.js';
import type { AccessVerifier } from '../access-verifier.js';
import type { ContentServiceClient } from '../content-client.js';
import type { GatewayObjectStorage } from '../object-storage.js';
import { InMemoryRateLimiter } from '../rate-limit.js';
import type { UserServiceClient } from '../user-client.js';
import { requireNormalUser } from './helpers.js';

export type AvatarRouteDeps = {
  userClient?: UserServiceClient | undefined;
  contentClient?: ContentServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  objectStorage?: GatewayObjectStorage | undefined;
  mediaUrlSigner?: { createDownload(objectKey: string): string } | undefined;
};

export const appendAvatarVersion = (signedUrl: string, version: number): string => {
  if (/x-amz-signature=/i.test(signedUrl)) return signedUrl;
  const sep = signedUrl.includes('?') ? '&' : '?';
  return `${signedUrl}${sep}v=${version}`;
};

type AvatarRecordResult = {
  oldAvatarMediaId?: string | null;
  oldLargeObjectKey?: string | null;
  oldSmallObjectKey?: string | null;
  avatarVersion?: number;
};

export const registerAvatarRoutes = (
  app: FastifyInstance,
  { userClient, contentClient, accessVerifier, objectStorage, mediaUrlSigner }: AvatarRouteDeps,
): void => {
  app.register(multipart, { limits: { fileSize: AVATAR_MAX_BYTES + 65_536, files: 1 } });
  const limiter = new InMemoryRateLimiter();

  const cleanupOldAvatar = async (
    userId: string,
    requestId: string,
    record: AvatarRecordResult,
  ): Promise<void> => {
    const tasks: Array<Promise<unknown>> = [];
    if (record.oldLargeObjectKey && objectStorage) {
      tasks.push(objectStorage.deleteObject(record.oldLargeObjectKey).catch(() => undefined));
    }
    if (record.oldSmallObjectKey && objectStorage) {
      tasks.push(objectStorage.deleteObject(record.oldSmallObjectKey).catch(() => undefined));
    }
    if (record.oldAvatarMediaId && contentClient?.delete) {
      tasks.push(contentClient.delete(`/v1/internal/media/${encodeURIComponent(record.oldAvatarMediaId)}`, userId, requestId).catch(() => undefined));
    }
    await Promise.allSettled(tasks);
  };

  const handleUpload = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !userClient || !contentClient) {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;

    const rate = limiter.consume(`avatar:${identity.userId}`, 10, 3_600_000);
    if (!rate.allowed) {
      return reply
        .code(429)
        .header('retry-after', String(rate.retryAfterSeconds))
        .send({ code: 'RATE_LIMITED', message: 'Too many avatar changes. Please wait before updating again.', requestId: request.id });
    }

    if (!objectStorage && !mediaUrlSigner) {
      return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE', message: 'Object storage is not configured.', requestId: request.id });
    }
    if (!objectStorage) {
      return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE', message: 'Object storage upload is not configured.', requestId: request.id });
    }

    let rawBuffer: Buffer;
    try {
      const part = await request.file();
      if (!part) {
        return reply.code(400).send({ code: 'AVATAR_FILE_REQUIRED', message: 'Choose an image file to upload.', requestId: request.id });
      }
      rawBuffer = await part.toBuffer();
    } catch {
      return reply.code(400).send({ code: 'INVALID_IMAGE_UPLOAD', message: 'Image must be JPG, PNG, or WebP and 5 MB or smaller.', requestId: request.id });
    }

    let processed;
    try {
      processed = await processAvatarImage(identity.userId, rawBuffer);
    } catch (error: unknown) {
      if (error instanceof InvalidAvatarFileError) {
        return reply.code(400).send({ code: 'INVALID_IMAGE_FORMAT', message: error.message, requestId: request.id });
      }
      throw error;
    }

    try {
      await Promise.all([
        objectStorage.putObject(processed.largeKey, processed.largeBuffer, processed.contentType),
        objectStorage.putObject(processed.smallKey, processed.smallBuffer, processed.contentType),
      ]);
      const assetRes = await contentClient.request('/v1/internal/media/ready-asset', identity.userId, request.id, {
        objectKey: processed.largeKey,
        contentType: processed.contentType,
      });
      if (assetRes.status < 200 || assetRes.status >= 300 || !assetRes.body || typeof assetRes.body !== 'object') {
        throw new Error('ASSET_REGISTER_FAILED');
      }
      const mediaId = (assetRes.body as { mediaId: string }).mediaId;
      const recRes = await userClient.request('/v1/me/avatar/record', identity.userId, request.id, {
        mediaId,
        smallObjectKey: processed.smallKey,
      });
      if (recRes.status < 200 || recRes.status >= 300) {
        throw new Error('PROFILE_AVATAR_RECORD_FAILED');
      }
      const record = (recRes.body ?? {}) as AvatarRecordResult;
      const version = Number(record.avatarVersion ?? 1);
      await cleanupOldAvatar(identity.userId, request.id, record);
      return reply.code(200).send({
        avatarUrl: appendAvatarVersion(objectStorage.createDownload(processed.largeKey), version),
        avatarSmallUrl: appendAvatarVersion(objectStorage.createDownload(processed.smallKey), version),
        avatarVersion: version,
      });
    } catch {
      await Promise.allSettled([
        objectStorage.deleteObject(processed.largeKey).catch(() => undefined),
        objectStorage.deleteObject(processed.smallKey).catch(() => undefined),
      ]);
      return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE', message: 'Failed to store profile photo.', requestId: request.id });
    }
  };

  const handleDelete = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !userClient?.delete) {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const recRes = await userClient.delete('/v1/me/avatar/record', identity.userId, request.id);
      const record = (recRes.body ?? {}) as AvatarRecordResult;
      await cleanupOldAvatar(identity.userId, request.id, record);
      return reply.code(200).send({
        avatarUrl: null,
        avatarSmallUrl: null,
        avatarVersion: Number(record.avatarVersion ?? 0),
      });
    } catch {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  };

  app.post('/me/avatar', handleUpload);
  app.post('/v1/me/avatar', handleUpload);
  app.delete('/me/avatar', handleDelete);
  app.delete('/v1/me/avatar', handleDelete);
};
