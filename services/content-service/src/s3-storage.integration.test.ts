import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { S3CompatibleStorage } from './s3-storage.js';

const endpoint = process.env.OBJECT_STORAGE_ENDPOINT;
const bucket = process.env.OBJECT_STORAGE_BUCKET;
const accessKeyId = process.env.OBJECT_STORAGE_ACCESS_KEY;
const secretAccessKey = process.env.OBJECT_STORAGE_SECRET_KEY;

describe.skipIf(!endpoint || !bucket || !accessKeyId || !secretAccessKey)('S3-compatible object storage', () => {
  it('uploads with a presigned URL and verifies the stored object with HEAD', async () => {
    const storage = new S3CompatibleStorage({ endpoint: endpoint!, bucket: bucket!, accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey!, region: process.env.OBJECT_STORAGE_REGION ?? 'us-east-1' });
    const objectKey = `integration/${randomUUID()}.txt`;
    const upload = await storage.createUpload(objectKey, 'text/plain', 5);
    const response = await fetch(upload.uploadUrl, { method: 'PUT', headers: { 'content-type': 'text/plain' }, body: 'genx\n' });
    expect(response.status).toBeGreaterThanOrEqual(200);
    expect(response.status).toBeLessThan(300);
    await expect(storage.exists(objectKey)).resolves.toBe(true);
  });
});
