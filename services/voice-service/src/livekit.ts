import { SignJWT } from 'jose';

export type VoiceLiveKitGrant = {
  configured: boolean;
  url: string;
  roomName: string;
  token: string;
  canPublish: boolean;
  expiresAt: string;
};

export class VoiceLiveKitTokenService {
  constructor(
    private readonly url: string,
    private readonly apiKey: string,
    private readonly apiSecret: string,
    private readonly ttlSeconds = 3600,
  ) {}

  async createAudioToken(
    voiceProfileId: string,
    displayName: string,
    roomName: string,
    canPublish: boolean,
  ): Promise<VoiceLiveKitGrant> {
    const expiresAt = new Date(Date.now() + this.ttlSeconds * 1000);
    const token = await new SignJWT({
      iss: this.apiKey,
      sub: voiceProfileId,
      name: displayName,
      video: {
        roomJoin: true,
        room: roomName,
        canPublish,
        canSubscribe: true,
        canPublishData: true,
        ...(canPublish ? { canPublishSources: ['microphone'] } : {}),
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
      canPublish,
      expiresAt: expiresAt.toISOString(),
    };
  }
}
