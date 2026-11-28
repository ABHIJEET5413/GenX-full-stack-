import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { AVATAR_MAX_BYTES, InvalidAvatarFileError, detectImageMime, processAvatarImage } from './avatar-processor.js';

describe('processAvatarImage', () => {
  it('sniffs image magic bytes cleanly and rejects fake headers', async () => {
    const jpeg = await sharp({ create: { width: 400, height: 300, channels: 3, background: '#ff3366' } })
      .withMetadata({ exif: { IFD0: { ImageDescription: 'GPS 12.34, 56.78 iPhone Secret' } } })
      .jpeg()
      .toBuffer();

    expect(detectImageMime(jpeg)).toBe('image/jpeg');
    expect(detectImageMime(Buffer.from('not-an-image.jpg'))).toBeNull();

    const processed = await processAvatarImage('11111111-1111-4111-8111-111111111111', jpeg);
    expect(processed.contentType).toBe('image/webp');
    expect(processed.largeKey).toMatch(/^avatars\/11111111-1111-4111-8111-111111111111\/.*-320\.webp$/);
    expect(processed.smallKey).toMatch(/^avatars\/11111111-1111-4111-8111-111111111111\/.*-96\.webp$/);

    const largeMeta = await sharp(processed.largeBuffer).metadata();
    const smallMeta = await sharp(processed.smallBuffer).metadata();
    expect(largeMeta).toMatchObject({ format: 'webp', width: 320, height: 320 });
    expect(smallMeta).toMatchObject({ format: 'webp', width: 96, height: 96 });
    expect(largeMeta.exif).toBeUndefined();
    expect(smallMeta.exif).toBeUndefined();
  });

  it('supports PNG and WebP and rejects >5MB or invalid payloads', async () => {
    const png = await sharp({ create: { width: 120, height: 120, channels: 4, background: { r: 20, g: 120, b: 220, alpha: 1 } } })
      .png()
      .toBuffer();
    expect(detectImageMime(png)).toBe('image/png');
    const fromPng = await processAvatarImage('11111111-1111-4111-8111-111111111111', png);
    expect((await sharp(fromPng.largeBuffer).metadata()).format).toBe('webp');

    await expect(processAvatarImage('u1', Buffer.from('FAKE_JPEG_HEADER'))).rejects.toBeInstanceOf(InvalidAvatarFileError);
    await expect(processAvatarImage('u1', Buffer.alloc(AVATAR_MAX_BYTES + 1, 1))).rejects.toBeInstanceOf(InvalidAvatarFileError);
  });
});
