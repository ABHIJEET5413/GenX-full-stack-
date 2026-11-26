import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readConfig } from './config.js';
import { createVerificationEmailDelivery } from './email-delivery.js';
import { OAuthStarts, type OAuthProvider, type ProviderConfig } from './oauth.js';
import { PrismaAuthRepository } from './prisma-repository.js';
import { UnavailableAuthRepository } from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';
import { TotpService } from './totp.js';
import { WebAuthnService } from './webauthn.js';

const config = readConfig(process.env);
const prisma = config.AUTH_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.AUTH_DATABASE_URL }) : undefined;
const repository = prisma ? new PrismaAuthRepository(prisma) : new UnavailableAuthRepository();
const tokens = config.AUTH_JWT_SECRET ? new TokenService(config.AUTH_JWT_SECRET) : undefined;
const sessions = tokens ? new SessionService(repository, tokens) : undefined;
const totp = config.AUTH_JWT_SECRET ? new TotpService(config.AUTH_JWT_SECRET) : undefined;
const email = createVerificationEmailDelivery(config);

const providers: Partial<Record<OAuthProvider, ProviderConfig>> = {};
if (config.GOOGLE_OAUTH_CLIENT_ID || config.ENABLE_MOCK_OAUTH) {
  providers.google = {
    clientId: config.GOOGLE_OAUTH_CLIENT_ID ?? 'mock-google-client',
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    redirectUri: `${config.AUTH_PUBLIC_URL}/oauth/callback?provider=google`,
    ...(config.GOOGLE_OAUTH_CLIENT_SECRET ? { clientSecret: config.GOOGLE_OAUTH_CLIENT_SECRET } : {})
  };
}
if (config.GITHUB_OAUTH_CLIENT_ID || config.ENABLE_MOCK_OAUTH) {
  providers.github = {
    clientId: config.GITHUB_OAUTH_CLIENT_ID ?? 'mock-github-client',
    authorizationEndpoint: 'https://github.com/login/oauth/authorize',
    redirectUri: `${config.AUTH_PUBLIC_URL}/oauth/callback?provider=github`,
    ...(config.GITHUB_OAUTH_CLIENT_SECRET ? { clientSecret: config.GITHUB_OAUTH_CLIENT_SECRET } : {})
  };
}
const oauth = new OAuthStarts(providers, { enableMockOAuth: config.ENABLE_MOCK_OAUTH === true });

const publicOrigin = new URL(config.AUTH_PUBLIC_URL);
const webauthn = config.ENABLE_WEBAUTHN === true
  ? new WebAuthnService({ rpId: publicOrigin.hostname, origin: publicOrigin.origin, enabled: true })
  : undefined;

const app = buildApp({
  repository,
  oauth,
  publicUrl: config.AUTH_PUBLIC_URL,
  secureCookies: config.NODE_ENV === 'production',
  ...(sessions ? { sessions } : {}),
  ...(tokens ? { tokens } : {}),
  ...(totp ? { totp } : {}),
  ...(email ? { email } : {}),
  ...(webauthn ? { webauthn } : {})
});

const stop = async () => { await app.close(); await prisma?.$disconnect(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
