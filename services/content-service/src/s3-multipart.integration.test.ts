import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { S3CompatibleStorage } from './s3-storage.js';

const endpoint = process.env.OBJECT_STORAGE_ENDPOINT;
const bucket = process.env.OBJECT_STORAGE_BUCKET;
const accessKeyId = process.env.OBJECT_STORAGE_ACCESS_KEY;
const secretAccessKey = process.env.OBJECT_STORAGE_SECRET_KEY;

describe.skipIf(!endpoint || !bucket || !accessKeyId || !secretAccessKey)('S3-compatible multipart storage', () => {
  it('creates, uploads and completes a multipart object', async () => {
    const storage = new S3CompatibleStorage({ endpoint: endpoint!, bucket: bucket!, accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey!, region: process.env.OBJECT_STORAGE_REGION ?? 'us-east-1' });
    const objectKey = `multipart/${randomUUID()}.txt`; const upload = await storage.createMultipart(objectKey, 'text/plain');
    const part = await fetch(storage.createPartUrl(objectKey, upload.uploadId, 1, upload.expiresAt), { method: 'PUT', body: 'genx multipart\n' });
    const eTag = part.headers.get('etag'); expect(part.ok).toBe(true); expect(eTag).toBeTruthy();
    await storage.completeMultipart(objectKey, upload.uploadId, [{ partNumber: 1, eTag: eTag! }]);
    await expect(storage.exists(objectKey)).resolves.toBe(true);
  });
});
