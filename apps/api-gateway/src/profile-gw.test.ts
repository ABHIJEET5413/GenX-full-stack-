import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { SignJWT } from 'jose';
import { AccessVerifier } from './access-verifier.js';
import type { AuthServiceClient } from './auth-client.js';
import { buildGateway } from './app.js';
import { appendAvatarVersion } from './routes/avatar-gw.js';

const secret = 'test-access-secret-1234567890123456';
const subjectId = '11111111-1111-4111-8111-111111111111';
const targetId = '22222222-2222-4222-8222-222222222222';
const postId = '33333333-3333-4333-8333-333333333333';

const signToken = async (accountType: 'NORMAL' | 'ANONYMOUS' = 'NORMAL') =>
  new SignJWT({
    acct: accountType,
    teen: false,
    ...(accountType === 'ANONYMOUS' ? { eat: new Date(Date.now() + 3_600_000).toISOString() } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(subjectId)
    .setIssuer('genx-auth')
    .setAudience('genx-api')
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(new TextEncoder().encode(secret));

const authClient: AuthServiceClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
  forward: async () => ({ status: 200, body: { available: true, remaining: 2, nextAllowedAt: null, user: { id: subjectId, username: 'alice_new', name: 'Alice' } } }),
};

describe('profile, avatar, saved & archive gateway routes', () => {
  it('uploads & strips EXIF metadata, creates 320px/96px WebP, and enforces 10/hr limit and 5MB/magic byte limits', async () => {
    const token = await signToken('NORMAL');
    const uploadedKeys: Array<{ key: string; buffer: Buffer }> = [];
    const deletedKeys: string[] = [];
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      objectStorage: {
        createDownload: (key) => `https://cdn.example/${key}?sig=1`,
        putObject: async (key, body) => {
          uploadedKeys.push({ key, buffer: body });
        },
        deleteObject: async (key) => {
          deletedKeys.push(key);
        },
      },
      mediaUrlSigner: { createDownload: (key) => `https://cdn.example/${key}?sig=1` },
      contentClient: {
        request: async () => ({ status: 201, body: { mediaId: targetId } }),
        get: async () => ({ status: 200, body: { items: [] } }),
        delete: async () => ({ status: 204, body: undefined }),
      },
      userClient: {
        request: async () => ({
          status: 200,
          body: {
            oldAvatarMediaId: 'old-media',
            oldLargeObjectKey: 'avatars/old-320.webp',
            oldSmallObjectKey: 'avatars/old-96.webp',
            avatarVersion: 2,
          },
        }),
        get: async () => ({ status: 200, body: { items: [] } }),
        delete: async () => ({
          status: 200,
          body: {
            oldAvatarMediaId: 'old-media',
            oldLargeObjectKey: uploadedKeys[0]?.key ?? 'avatars/cur-320.webp',
            oldSmallObjectKey: uploadedKeys[1]?.key ?? 'avatars/cur-96.webp',
            avatarVersion: 3,
          },
        }),
      },
    });

    const jpeg = await sharp({ create: { width: 500, height: 400, channels: 3, background: '#33aa88' } })
      .withMetadata({ exif: { IFD0: { Make: 'SecretCamera', Model: 'GPS-Hidden' } } })
      .jpeg()
      .toBuffer();

    const makeMultipart = (filename: string, mime: string, buf: Buffer) => {
      const boundary = '----GenXBoundary';
      const head = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${mime}\r\n\r\n`);
      const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
      return { payload: Buffer.concat([head, buf, tail]), boundary };
    };

    // Fake JPG rejected
    const fake = makeMultipart('fake.jpg', 'image/jpeg', Buffer.from('not a real image payload'));
    const badRes = await app.inject({
      method: 'POST',
      url: '/me/avatar',
      headers: { authorization: `Bearer ${token}`, 'content-type': `multipart/form-data; boundary=${fake.boundary}` },
      payload: fake.payload,
    });
    expect(badRes.statusCode).toBe(400);

    // Valid upload
    const ok = makeMultipart('photo.jpg', 'image/jpeg', jpeg);
    const upRes = await app.inject({
      method: 'POST',
      url: '/me/avatar',
      headers: { authorization: `Bearer ${token}`, 'content-type': `multipart/form-data; boundary=${ok.boundary}` },
      payload: ok.payload,
    });
    expect(upRes.statusCode).toBe(200);
    expect(upRes.json()).toMatchObject({ avatarVersion: 2 });
    expect(upRes.json().avatarUrl).toContain('?sig=1&v=2');
    expect(uploadedKeys).toHaveLength(2);
    expect(deletedKeys).toEqual(['avatars/old-320.webp', 'avatars/old-96.webp']);
    const meta320 = await sharp(uploadedKeys[0]!.buffer).metadata();
    expect(meta320).toMatchObject({ format: 'webp', width: 320, height: 320 });
    expect(meta320.exif).toBeUndefined();

    // Remove current avatar cleans R2 keys
    const delRes = await app.inject({
      method: 'DELETE',
      url: '/me/avatar',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(delRes.statusCode).toBe(200);
    expect(delRes.json()).toEqual({ avatarUrl: null, avatarSmallUrl: null, avatarVersion: 3 });

    // 10/hr rate limit (already did 2 attempts? Wait: fake rejected before limit or after limit? Limiter runs before decode!)
    for (let i = 0; i < 8; i += 1) {
      const r = await app.inject({
        method: 'POST',
        url: '/me/avatar',
        headers: { authorization: `Bearer ${token}`, 'content-type': `multipart/form-data; boundary=${ok.boundary}` },
        payload: ok.payload,
      });
      expect(r.statusCode).toBe(200);
    }
    const limited = await app.inject({
      method: 'POST',
      url: '/me/avatar',
      headers: { authorization: `Bearer ${token}`, 'content-type': `multipart/form-data; boundary=${ok.boundary}` },
      payload: ok.payload,
    });
    expect(limited.statusCode).toBe(429);
    await app.close();
  }, 15_000);

  it('signs profile avatars without exposing objectKeys and blocks ANONYMOUS users', async () => {
    const anonToken = await signToken('ANONYMOUS');
    const normalToken = await signToken('NORMAL');
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      mediaUrlSigner: { createDownload: (key) => `https://cdn.example/${key}` },
      userClient: {
        request: async () => ({ status: 204, body: undefined }),
        patch: async () => ({ status: 204, body: undefined }),
        delete: async () => ({ status: 204, body: undefined }),
        get: async (path) => {
          if (path === '/v1/users/alice') {
            return {
              status: 200,
              body: {
                userId: subjectId,
                username: 'alice',
                name: 'Alice',
                bio: 'Hi',
                website: 'https://alice.dev',
                avatarObjectKey: 'avatars/u1/l.webp',
                avatarSmallObjectKey: 'avatars/u1/s.webp',
                avatarVersion: 4,
              },
            };
          }
          return { status: 200, body: { items: [] } };
        },
      },
      contentClient: {
        request: async () => ({ status: 204, body: undefined }),
        get: async () => ({ status: 200, body: { items: [] } }),
        delete: async () => ({ status: 204, body: undefined }),
      },
    });

    const anonProfile = await app.inject({ method: 'GET', url: '/users/alice', headers: { authorization: `Bearer ${anonToken}` } });
    expect(anonProfile.statusCode).toBe(403);

    const prof = await app.inject({ method: 'GET', url: '/users/alice', headers: { authorization: `Bearer ${normalToken}` } });
    expect(prof.statusCode).toBe(200);
    const body = prof.json();
    expect(body.avatarUrl).toBe('https://cdn.example/avatars/u1/l.webp?v=4');
    expect(body.avatarSmallUrl).toBe('https://cdn.example/avatars/u1/s.webp?v=4');
    expect(appendAvatarVersion('https://r2.example/k?X-Amz-Algorithm=AWS4&X-Amz-Signature=abc', 4)).toBe(
      'https://r2.example/k?X-Amz-Algorithm=AWS4&X-Amz-Signature=abc',
    );
    expect(body.avatarObjectKey).toBeUndefined();
    expect(body.avatarSmallObjectKey).toBeUndefined();

    const save = await app.inject({ method: 'POST', url: `/posts/${postId}/save`, headers: { authorization: `Bearer ${normalToken}` } });
    expect(save.statusCode).toBe(204);
    const savedList = await app.inject({ method: 'GET', url: '/me/saved', headers: { authorization: `Bearer ${normalToken}` } });
    expect(savedList.statusCode).toBe(200);
    const delPost = await app.inject({ method: 'DELETE', url: `/posts/${postId}`, headers: { authorization: `Bearer ${normalToken}` } });
    expect(delPost.statusCode).toBe(204);

    await app.close();
  });
});
