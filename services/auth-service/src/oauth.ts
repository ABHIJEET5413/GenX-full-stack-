import { createHash } from 'node:crypto';

export type OAuthProvider = 'google' | 'github';
export type OAuthProfile = {
  provider: OAuthProvider;
  providerAccountId: string;
  email: string;
  name?: string;
};
export type ProviderConfig = {
  authorizationEndpoint: string;
  clientId: string;
  redirectUri: string;
  clientSecret?: string;
  tokenEndpoint?: string;
  userInfoEndpoint?: string;
};
export type OAuthOptions = {
  enableMockOAuth?: boolean;
};

type OAuthErrorCode =
  | 'OAUTH_PROVIDER_UNSUPPORTED'
  | 'OAUTH_NOT_CONFIGURED'
  | 'OAUTH_CODE_INVALID'
  | 'OAUTH_EXCHANGE_FAILED'
  | 'OAUTH_EMAIL_NOT_VERIFIED';

export class OAuthError extends Error {
  constructor(readonly code: OAuthErrorCode, message: string) {
    super(message);
    this.name = 'OAuthError';
  }
}

const DEFAULT_ENDPOINTS: Record<OAuthProvider, { token: string; userInfo: string }> = {
  google: {
    token: 'https://oauth2.googleapis.com/token',
    userInfo: 'https://openidconnect.googleapis.com/v1/userinfo'
  },
  github: {
    token: 'https://github.com/login/oauth/access_token',
    userInfo: 'https://api.github.com/user'
  }
};

const isProvider = (value: string): value is OAuthProvider => value === 'google' || value === 'github';
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const readJsonRecord = async (response: Response): Promise<Record<string, unknown>> => {
  if (!response.ok) throw new OAuthError('OAUTH_EXCHANGE_FAILED', `OAuth provider responded with status ${response.status}`);
  const parsed: unknown = await response.json();
  if (!isRecord(parsed)) throw new OAuthError('OAUTH_EXCHANGE_FAILED', 'OAuth provider returned a non-object payload');
  return parsed;
};

const mockProfile = (provider: OAuthProvider, code: string): OAuthProfile => {
  const digest = createHash('sha256').update(`${provider}:${code}`).digest('hex').slice(0, 16);
  return {
    provider,
    providerAccountId: `mock-${provider}-${digest}`,
    email: `${provider}-${digest}@oauth.genx.test`,
    name: `Mock ${provider === 'google' ? 'Google' : 'GitHub'} ${digest.slice(0, 6)}`
  };
};

const resolveGitHubEmail = async (user: Record<string, unknown>, userInfoEndpoint: string, accessToken: string): Promise<string | null> => {
  if (typeof user.email === 'string' && user.email.trim().length > 0) return user.email.trim().toLowerCase();
  const emailsUrl = userInfoEndpoint.endsWith('/user') ? `${userInfoEndpoint}/emails` : 'https://api.github.com/user/emails';
  const response = await fetch(emailsUrl, {
    headers: { authorization: `Bearer ${accessToken}`, accept: 'application/vnd.github+json', 'user-agent': 'genx-auth-service' }
  });
  if (!response.ok) return null;
  const entries: unknown = await response.json();
  if (!Array.isArray(entries)) return null;
  const verified = entries.filter(
    (item): item is { email: string; primary?: boolean; verified?: boolean } =>
      isRecord(item) && typeof item.email === 'string' && item.verified === true
  );
  const chosen = verified.find((item) => item.primary) ?? verified[0];
  return chosen ? chosen.email.trim().toLowerCase() : null;
};

export class OAuthStarts {
  constructor(
    private readonly providers: Partial<Record<OAuthProvider, ProviderConfig>>,
    private readonly options: OAuthOptions = {}
  ) {}

  authorizationUrl(provider: string, state: string): string | null {
    if (!isProvider(provider)) return null;
    const config = this.providers[provider];
    if (!config) return null;
    const query = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      scope: provider === 'google' ? 'openid email profile' : 'read:user user:email',
      state
    });
    return `${config.authorizationEndpoint}?${query}`;
  }

  /** Exchanges an authorization code via local deterministic mock or provider token+userinfo endpoints. */
  async exchangeCode(provider: string, code: string): Promise<OAuthProfile> {
    if (!isProvider(provider)) throw new OAuthError('OAUTH_PROVIDER_UNSUPPORTED', 'Unsupported OAuth provider');
    const trimmedCode = code.trim();
    if (!trimmedCode) throw new OAuthError('OAUTH_CODE_INVALID', 'Authorization code is required');
    if (this.options.enableMockOAuth === true) return mockProfile(provider, trimmedCode);

    const config = this.providers[provider];
    if (!config?.clientSecret) throw new OAuthError('OAUTH_NOT_CONFIGURED', 'OAuth provider secret is not configured');

    const defaults = DEFAULT_ENDPOINTS[provider];
    const tokenEndpoint = config.tokenEndpoint ?? defaults.token;
    const userInfoEndpoint = config.userInfoEndpoint ?? defaults.userInfo;
    const tokenParams = new URLSearchParams({
      code: trimmedCode,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      ...(provider === 'google' ? { grant_type: 'authorization_code' } : {})
    });
    const tokenBody = await readJsonRecord(await fetch(tokenEndpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
      body: tokenParams.toString()
    }));
    if (typeof tokenBody.access_token !== 'string' || tokenBody.access_token.length === 0) {
      throw new OAuthError('OAUTH_EXCHANGE_FAILED', 'OAuth token response missing access_token');
    }

    const accessToken = tokenBody.access_token;
    const userHeaders: Record<string, string> = { authorization: `Bearer ${accessToken}`, accept: 'application/json' };
    if (provider === 'github') userHeaders['user-agent'] = 'genx-auth-service';
    const user = await readJsonRecord(await fetch(userInfoEndpoint, { headers: userHeaders }));

    if (provider === 'google') {
      if (typeof user.sub !== 'string' || !user.sub || typeof user.email !== 'string' || !user.email) {
        throw new OAuthError('OAUTH_EXCHANGE_FAILED', 'Google userinfo response missing sub or email');
      }
      if (user.email_verified === false) throw new OAuthError('OAUTH_EMAIL_NOT_VERIFIED', 'Google account email is not verified');
      const name = typeof user.name === 'string' && user.name.trim() ? user.name.trim() : undefined;
      return { provider, providerAccountId: user.sub, email: user.email.trim().toLowerCase(), ...(name ? { name } : {}) };
    }

    const accountId = typeof user.id === 'number' || typeof user.id === 'string' ? String(user.id) : '';
    const email = await resolveGitHubEmail(user, userInfoEndpoint, accessToken);
    if (!accountId || !email) throw new OAuthError('OAUTH_EXCHANGE_FAILED', 'GitHub userinfo response missing id or verified email');
    const name = typeof user.name === 'string' && user.name.trim() ? user.name.trim() : typeof user.login === 'string' ? user.login : undefined;
    return { provider, providerAccountId: accountId, email, ...(name ? { name } : {}) };
  }
}
