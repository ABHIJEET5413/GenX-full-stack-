import { createHmac } from 'node:crypto';

export type IceServerConfig = {
  urls: string[];
  username?: string;
  credential?: string;
};

export type IceConfiguration = {
  iceServers: IceServerConfig[];
  ttlSeconds: number;
  expiresAt: string;
};

export type StaticTurnConfig = {
  urls: string[];
  username: string;
  credential: string;
};

export class TurnCredentialService {
  constructor(
    private readonly turnUrls: string[],
    private readonly sharedSecret: string,
    private readonly stunUrls: string[] = ['stun:stun.l.google.com:19302'],
    private readonly ttlSeconds = 3600,
    private readonly now: () => Date = () => new Date(),
    private readonly staticTurn?: StaticTurnConfig,
  ) {
    if (turnUrls.length === 0 && !staticTurn) throw new Error('TURN_URL_REQUIRED');
    if (!staticTurn && sharedSecret.length < 16) throw new Error('TURN_SECRET_TOO_SHORT');
  }

  issueFor(userId: string): IceConfiguration {
    const expiryUnix = Math.floor(this.now().getTime() / 1000) + this.ttlSeconds;
    const iceServers: IceServerConfig[] = [];
    if (this.stunUrls.length > 0) iceServers.push({ urls: this.stunUrls });

    if (this.staticTurn && this.staticTurn.urls.length > 0) {
      iceServers.push({
        urls: this.staticTurn.urls,
        username: this.staticTurn.username,
        credential: this.staticTurn.credential,
      });
    } else {
      const username = `${expiryUnix}:${userId}`;
      const credential = createHmac('sha1', this.sharedSecret).update(username).digest('base64');
      iceServers.push({ urls: this.turnUrls, username, credential });
    }

    return {
      iceServers,
      ttlSeconds: this.ttlSeconds,
      expiresAt: new Date(expiryUnix * 1000).toISOString(),
    };
  }
}
