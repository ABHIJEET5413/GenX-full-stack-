import { SignJWT } from 'jose';

export class LiveBroadcastTokenService {
  constructor(
    private readonly url: string,
    private readonly apiKey: string,
    private readonly apiSecret: string,
  ) {}

  async createToken(userId: string, roomName: string, canPublish: boolean): Promise<{ url: string; roomName: string; token: string }> {
    const token = await new SignJWT({
      iss: this.apiKey,
      sub: userId,
      video: { roomJoin: true, room: roomName, canPublish, canSubscribe: true, canPublishData: true },
    })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setExpirationTime('2h')
      .sign(new TextEncoder().encode(this.apiSecret));
    return { url: this.url, roomName, token };
  }
}
