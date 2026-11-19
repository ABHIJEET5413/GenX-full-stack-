import { describe, expect, it } from 'vitest';
import { S3CompatibleStorage } from './s3-storage.js';

describe('S3CompatibleStorage', () => {
  const config = { endpoint: 'http://localhost:9000', bucket: 'genx-media', accessKeyId: 'access', secretAccessKey: 'secret', region: 'us-east-1' };

  it('creates a path-style presigned PUT URL without requiring internal AWS headers', async () => {
    const storage = new S3CompatibleStorage(config);
    const instruction = await storage.createUpload('media/user 1/photo.jpg', 'image/jpeg', 100);
    const url = new URL(instruction.uploadUrl);
    expect(url.pathname).toBe('/genx-media/media/user%201/photo.jpg');
    expect(url.searchParams.get('X-Amz-Algorithm')).toBe('AWS4-HMAC-SHA256');
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toBe('content-type;host');
    expect(url.searchParams.get('X-Amz-Signature')).toMatch(/^[a-f0-9]{64}$/);
  });

  it('uses a signed HEAD request to verify object existence', async () => {
    let method = ''; let authorization = '';
    const storage = new S3CompatibleStorage(config, async (_url, init) => { method = init.method ?? ''; authorization = String((init.headers as Record<string, string>).authorization); return { status: 200 }; });
    await expect(storage.exists('media/user/photo.jpg')).resolves.toBe(true);
    expect(method).toBe('HEAD');
    expect(authorization).toMatch(/^AWS4-HMAC-SHA256 /);
  });
});
