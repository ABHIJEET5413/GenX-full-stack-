import { createCipheriv, createDecipheriv, createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const encode = (value: Buffer): string => {
  let bits = ''; for (const byte of value) bits += byte.toString(2).padStart(8, '0');
  return Array.from({ length: Math.ceil(bits.length / 5) }, (_, index) => alphabet[Number.parseInt(bits.slice(index * 5, index * 5 + 5).padEnd(5, '0'), 2)]).join('');
};
const decode = (value: string): Buffer => {
  const clean = value.replace(/\s/g, '').toUpperCase(); let bits = '';
  for (const character of clean) { const index = alphabet.indexOf(character); if (index < 0) throw new Error('INVALID_TOTP_SECRET'); bits += index.toString(2).padStart(5, '0'); }
  return Buffer.from(Array.from({ length: Math.floor(bits.length / 8) }, (_, index) => Number.parseInt(bits.slice(index * 8, index * 8 + 8), 2)));
};

export class TotpService {
  private readonly key: Buffer;
  constructor(secret: string) { this.key = createHash('sha256').update(secret).digest(); }
  createSecret(): string { return encode(randomBytes(20)); }
  encrypt(secret: string): string {
    const iv = randomBytes(12); const cipher = createCipheriv('aes-256-gcm', this.key, iv); const value = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    return `${iv.toString('base64url')}.${cipher.getAuthTag().toString('base64url')}.${value.toString('base64url')}`;
  }
  decrypt(value: string): string {
    const [ivText, tagText, encrypted] = value.split('.'); if (!ivText || !tagText || !encrypted) throw new Error('INVALID_TOTP_SECRET');
    const decipher = createDecipheriv('aes-256-gcm', this.key, Buffer.from(ivText, 'base64url')); decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(encrypted, 'base64url')), decipher.final()]).toString('utf8');
  }
  code(secretText: string, now = Date.now()): string {
    const secret = decode(secretText); const counter = Math.floor(now / 30_000); const bytes = Buffer.alloc(8); bytes.writeBigUInt64BE(BigInt(counter)); const digest = createHmac('sha1', secret).update(bytes).digest(); const index = (digest[digest.length - 1] ?? 0) & 15;
    return String((((digest[index] ?? 0) & 127) << 24 | (digest[index + 1] ?? 0) << 16 | (digest[index + 2] ?? 0) << 8 | (digest[index + 3] ?? 0)) % 1_000_000).padStart(6, '0');
  }
  verify(encryptedSecret: string, code: string, now = Date.now()): boolean {
    return [-1, 0, 1].some((offset) => {
      const expected = this.code(this.decrypt(encryptedSecret), now + offset * 30_000);
      return timingSafeEqual(Buffer.from(expected), Buffer.from(code));
    });
  }
}
