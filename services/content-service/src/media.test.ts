import { describe, expect, it } from 'vitest';
import { MediaCompletionService, MediaService, MultipartMediaService } from './media.js';

describe('media service', () => {
  it('creates a signed object-store instruction and metadata record', async () => {
    let savedKey = '';
    const service = new MediaService({ createPendingAsset: async (_owner, _id, key) => { savedKey = key; }, pendingObjectKey: async () => null, markReady: async () => {} }, { createUpload: async () => ({ uploadUrl: 'https://storage.example/upload', expiresAt: new Date('2030-01-01') }) });
    const result = await service.createUpload('123e4567-e89b-12d3-a456-426614174000', { filename: 'photo name.jpg', contentType: 'image/jpeg', contentLength: 100, idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' });
    expect(result.uploadUrl).toBe('https://storage.example/upload');
    expect(savedKey).toContain('photo_name.jpg');
  });
  it('verifies an object before marking it ready', async () => {
    let marked = false;
    const service = new MediaCompletionService({ createPendingAsset: async () => {}, pendingObjectKey: async () => 'media/key', markReady: async () => { marked = true; } }, { exists: async () => true });
    await expect(service.completeUpload('owner', 'media')).resolves.toBe(true);
    expect(marked).toBe(true);
  });
  it('creates direct part URLs and completes only a pending multipart upload', async () => {
    let saved = false; let completed = false;
    const repository = { createPendingAsset: async () => {}, pendingObjectKey: async () => null, markReady: async () => {}, createMultipartUpload: async () => { saved = true; }, pendingMultipart: async () => ({ objectKey: 'media/key', uploadId: 'storage-upload', expiresAt: new Date(Date.now() + 60_000) }), markMultipartComplete: async () => { completed = true; } };
    const storage = { createMultipart: async () => ({ uploadId: 'storage-upload', expiresAt: new Date(Date.now() + 60_000) }), createPartUrl: (_key: string, _upload: string, partNumber: number) => `https://storage.example/part/${partNumber}`, completeMultipart: async () => {} };
    const service = new MultipartMediaService(repository, storage);
    const created = await service.createUpload('123e4567-e89b-12d3-a456-426614174000', { filename: 'movie.mp4', contentType: 'video/mp4', contentLength: 10_000_000, partSize: 5_000_000, idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' });
    expect(saved).toBe(true); expect(created.parts).toHaveLength(2);
    await expect(service.completeUpload('owner', { mediaId: created.mediaId, idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', parts: [{ partNumber: 1, eTag: 'etag-1' }, { partNumber: 2, eTag: 'etag-2' }] })).resolves.toBe(true);
    expect(completed).toBe(true);
  });
});
