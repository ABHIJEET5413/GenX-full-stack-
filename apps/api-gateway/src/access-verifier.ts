import { jwtVerify } from 'jose';

export class AccessVerifier {
  private readonly key: Uint8Array;
  constructor(secret: string) {
    if (secret.length < 32) throw new Error('AUTH_JWT_SECRET must be at least 32 characters');
    this.key = new TextEncoder().encode(secret);
  }
  async subject(authorization: string | undefined): Promise<string | undefined> {
    if (!authorization?.startsWith('Bearer ')) return undefined;
    try {
      const { payload } = await jwtVerify(authorization.slice(7), this.key, { algorithms: ['HS256'] });
      return typeof payload.sub === 'string' ? payload.sub : undefined;
    } catch { return undefined; }
  }
}
