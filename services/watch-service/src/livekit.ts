import { SignJWT } from 'jose';

export type WatchLiveKitGrant = {
  configured: boolean;
  url: string;
  roomName: string;
  token: string;
  expiresAt: string;
};

export class WatchLiveKitTokenService {
  constructor(
    private readonly url: string,
    private readonly apiKey: string,
    private readonly apiSecret: string,
    private readonly ttlSeconds = 3600,
  ) {}

  async createJoinToken(userId: string, displayName: string, roomName: string): Promise<WatchLiveKitGrant> {
    const expiresAt = new Date(Date.now() + this.ttlSeconds * 1000);
    const token = await new SignJWT({
      iss: this.apiKey,
      sub: userId,
      name: displayName,
      video: {
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
        canPublishSources: ['camera', 'microphone'],
      },
    })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setExpirationTime(expiresAt)
      .sign(new TextEncoder().encode(this.apiSecret));

    return {
      configured: true,
      url: this.url,
      roomName,
      token,
      expiresAt: expiresAt.toISOString(),
    };
  }
}
