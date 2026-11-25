import { SignJWT } from 'jose';

export type LiveKitJoinGrant = {
  url: string;
  roomName: string;
  token: string;
  canScreenShare: boolean;
  expiresAt: string;
};

export class LiveKitTokenService {
  constructor(
    private readonly url: string,
    private readonly apiKey: string,
    private readonly apiSecret: string,
    private readonly ttlSeconds = 3600,
  ) {}

  async createJoinToken(userId: string, roomName: string, canScreenShare = true): Promise<LiveKitJoinGrant> {
    const expiresAt = new Date(Date.now() + this.ttlSeconds * 1000);
    const token = await new SignJWT({
      iss: this.apiKey,
      sub: userId,
      video: {
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
        canPublishSources: canScreenShare ? ['camera', 'microphone', 'screen_share', 'screen_share_audio'] : ['camera', 'microphone'],
      },
    })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setExpirationTime(expiresAt)
      .sign(new TextEncoder().encode(this.apiSecret));

    return { url: this.url, roomName, token, canScreenShare, expiresAt: expiresAt.toISOString() };
  }
}
