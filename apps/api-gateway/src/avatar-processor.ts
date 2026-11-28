import { randomUUID } from 'node:crypto';
import sharp from 'sharp';

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const ALLOWED_AVATAR_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export class InvalidAvatarFileError extends Error {
  constructor(message = 'Unsupported or invalid image file. Upload JPG, PNG, or WebP up to 5 MB.') {
    super(message);
  }
}

export function detectImageMime(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

export type ProcessedAvatarVariants = {
  largeKey: string;
  smallKey: string;
  largeBuffer: Buffer;
  smallBuffer: Buffer;
  contentType: 'image/webp';
};

export async function processAvatarImage(userId: string, rawBuffer: Buffer): Promise<ProcessedAvatarVariants> {
  if (!rawBuffer.length || rawBuffer.length > AVATAR_MAX_BYTES) {
    throw new InvalidAvatarFileError('Avatar image must be between 1 byte and 5 MB.');
  }
  const sniffed = detectImageMime(rawBuffer);
  if (!sniffed) {
    throw new InvalidAvatarFileError('File contents do not match a valid JPG, PNG, or WebP image.');
  }

  let metadata;
  try {
    metadata = await sharp(rawBuffer).metadata();
  } catch {
    throw new InvalidAvatarFileError('Image could not be decoded.');
  }
  if (!metadata.width || !metadata.height || metadata.width > 12_000 || metadata.height > 12_000) {
    throw new InvalidAvatarFileError('Image dimensions are invalid or too large.');
  }

  const basePipeline = sharp(rawBuffer, { limitInputPixels: 64_000_000 }).rotate();
  const [largeBuffer, smallBuffer] = await Promise.all([
    basePipeline
      .clone()
      .resize(320, 320, { fit: 'cover', position: 'centre' })
      .webp({ quality: 88 })
      .toBuffer(),
    basePipeline
      .clone()
      .resize(96, 96, { fit: 'cover', position: 'centre' })
      .webp({ quality: 84 })
      .toBuffer(),
  ]);

  const token = randomUUID();
  return {
    largeKey: `avatars/${userId}/${token}-320.webp`,
    smallKey: `avatars/${userId}/${token}-96.webp`,
    largeBuffer,
    smallBuffer,
    contentType: 'image/webp',
  };
}
