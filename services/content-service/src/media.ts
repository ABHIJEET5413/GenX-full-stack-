import { randomUUID } from 'node:crypto';
import type { z } from 'zod';
import type { completeMultipartUploadSchema, createMultipartUploadSchema, createUploadSchema } from '@genx/shared-types';
import type { MultipartPart } from './s3-storage.js';

export type CreateUpload = z.infer<typeof createUploadSchema>;
export type CreateMultipartUpload = z.infer<typeof createMultipartUploadSchema>;
export type CompleteMultipartUpload = z.infer<typeof completeMultipartUploadSchema>;
export type UploadInstruction = { mediaId: string; objectKey: string; uploadUrl: string; expiresAt: Date };
export interface ObjectStorageSigner { createUpload(objectKey: string, contentType: string, contentLength: number): Promise<{ uploadUrl: string; expiresAt: Date }>; }
export interface ObjectStorageVerifier { exists(objectKey: string): Promise<boolean>; }
export interface MultipartStorage { createMultipart(objectKey: string, contentType: string): Promise<{ uploadId: string; expiresAt: Date }>; createPartUrl(objectKey: string, uploadId: string, partNumber: number, expiresAt: Date): string; completeMultipart(objectKey: string, uploadId: string, parts: MultipartPart[]): Promise<void>; }
export interface MediaRepository { createPendingAsset(ownerId: string, mediaId: string, objectKey: string, contentType: string): Promise<void>; pendingObjectKey(ownerId: string, mediaId: string): Promise<string | null>; markReady(ownerId: string, mediaId: string): Promise<void>; }
export interface MultipartRepository extends MediaRepository { createMultipartUpload(ownerId: string, mediaId: string, objectKey: string, contentType: string, uploadId: string, partSize: number, expiresAt: Date): Promise<void>; pendingMultipart(ownerId: string, mediaId: string): Promise<{ objectKey: string; uploadId: string; expiresAt: Date } | null>; markMultipartComplete(ownerId: string, mediaId: string): Promise<void>; }

export class MediaService {
  constructor(private readonly repository: MediaRepository, private readonly storage: ObjectStorageSigner) {}
  async createUpload(
    ownerId: string,
    input: { filename: string; contentType: string; contentLength: number; idempotencyKey?: string },
  ): Promise<UploadInstruction> {
    const mediaId = randomUUID();
    const safeName = input.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectKey = `media/${ownerId}/${mediaId}/${safeName}`;
    const signed = await this.storage.createUpload(objectKey, input.contentType, input.contentLength);
    await this.repository.createPendingAsset(ownerId, mediaId, objectKey, input.contentType);
    return { mediaId, objectKey, ...signed };
  }
}

export class MultipartMediaService {
  constructor(private readonly repository: MultipartRepository, private readonly storage: MultipartStorage) {}
  async createUpload(ownerId: string, input: CreateMultipartUpload): Promise<{ mediaId: string; objectKey: string; partSize: number; expiresAt: Date; parts: Array<{ partNumber: number; uploadUrl: string }> }> {
    const mediaId = randomUUID(); const safeName = input.filename.replace(/[^a-zA-Z0-9._-]/g, '_'); const objectKey = `media/${ownerId}/${mediaId}/${safeName}`;
    const upload = await this.storage.createMultipart(objectKey, input.contentType); const count = Math.ceil(input.contentLength / input.partSize);
    await this.repository.createMultipartUpload(ownerId, mediaId, objectKey, input.contentType, upload.uploadId, input.partSize, upload.expiresAt);
    return { mediaId, objectKey, partSize: input.partSize, expiresAt: upload.expiresAt, parts: Array.from({ length: count }, (_value, index) => ({ partNumber: index + 1, uploadUrl: this.storage.createPartUrl(objectKey, upload.uploadId, index + 1, upload.expiresAt) })) };
  }
  async completeUpload(ownerId: string, input: CompleteMultipartUpload): Promise<boolean> {
    const upload = await this.repository.pendingMultipart(ownerId, input.mediaId); if (!upload || upload.expiresAt <= new Date()) return false;
    await this.storage.completeMultipart(upload.objectKey, upload.uploadId, input.parts); await this.repository.markMultipartComplete(ownerId, input.mediaId); return true;
  }
}

export class MediaCompletionService {
  constructor(private readonly repository: MediaRepository, private readonly storage: ObjectStorageVerifier) {}
  async completeUpload(ownerId: string, mediaId: string): Promise<boolean> {
    const objectKey = await this.repository.pendingObjectKey(ownerId, mediaId);
    if (!objectKey) return false;
    if (!await this.storage.exists(objectKey)) return false;
    await this.repository.markReady(ownerId, mediaId);
    return true;
  }
}
